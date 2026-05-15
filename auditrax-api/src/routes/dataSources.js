// Data source routes.
// Full CRUD: Create (via Drive connect), Read, Update, Delete
// Handles Google Drive OAuth connection, folder selection, and file sync.

import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/requireAuth.js";
import { DataSource, Document, DocumentChunk, User } from "../models/index.js";
import { env } from "../config/env.js";
import {
  getAuthUrl,
  getTokensFromCode,
  listFolders,
  listFilesInFolder,
  downloadFile,
  getFileType,
} from "../services/googleDrive.js";
import fs from "fs";
import path from "path";

const router = Router();

async function getMongoOrgId(req) {
  if (req.user?.org_id && mongoose.Types.ObjectId.isValid(req.user.org_id)) {
    return req.user.org_id.toString();
  }
  if (!req.user?.email) return null;
  const user = await User.findOne({ email: req.user.email.toLowerCase() }).lean();
  return user?.org_id?.toString() || null;
}

// CREATE — POST /data-sources/google-drive/connect
router.post("/google-drive/connect", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);

    if (!orgId) {
      return res.status(400).json({
        error: { message: "User is not synced with MongoDB. Call POST /auth/sync after login first." },
      });
    }

    const state = Buffer.from(
      JSON.stringify({
        org_id: orgId,
        email: req.user.email,
      })
    ).toString("base64");

    const authUrl = getAuthUrl(state);
    res.json({ auth_url: authUrl });
  } catch (err) {
    next(err);
  }
});

// CREATE (callback) — GET /data-sources/google-drive/callback
router.get("/google-drive/callback", async (req, res) => {
  try {
    const { code, state } = req.query;

    if (!code || !state) {
      return res.redirect(`${env.frontendUrl}/documents?error=missing_params`);
    }

    const stateData = JSON.parse(Buffer.from(state, "base64").toString("utf8"));
    const { org_id } = stateData;

    if (!org_id || !mongoose.Types.ObjectId.isValid(org_id)) {
      return res.redirect(`${env.frontendUrl}/documents?error=invalid_org_id`);
    }

    const tokens = await getTokensFromCode(code);

    const dataSource = await DataSource.create({
      org_id: new mongoose.Types.ObjectId(org_id),
      type: "google_drive",
      drive_folder_id: null,
      oauth_token_enc: JSON.stringify(tokens),
      sync_status: "idle",
    });

    console.log(`[drive] tokens saved for org ${org_id}, data_source ${dataSource._id}`);
    res.redirect(`${env.frontendUrl}/documents?drive=connected&source_id=${dataSource._id}`);
  } catch (err) {
    console.error("[drive] callback error:", err.message);
    res.redirect(`${env.frontendUrl}/documents?error=auth_failed`);
  }
});

// READ FOLDERS — GET /data-sources/google-drive/folders?source_id=xxx
router.get("/google-drive/folders", requireAuth, async (req, res, next) => {
  try {
    const { source_id } = req.query;
    const orgId = await getMongoOrgId(req);

    if (!orgId) {
      return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });
    }

    if (!source_id) {
      return res.status(400).json({ error: { message: "source_id query param is required" } });
    }

    const dataSource = await DataSource.findOne({ _id: source_id, org_id: orgId });

    if (!dataSource || !dataSource.oauth_token_enc) {
      return res.status(404).json({ error: { message: "Data source not found or no tokens stored" } });
    }

    const tokens = JSON.parse(dataSource.oauth_token_enc);
    const folders = await listFolders(tokens);
    res.json({ folders });
  } catch (err) {
    console.error("[drive] list folders error:", err.message);
    next(err);
  }
});

// UPDATE FOLDER — POST /data-sources/:id/select-folder
router.post("/:id/select-folder", requireAuth, async (req, res, next) => {
  try {
    const { folder_id } = req.body;
    const orgId = await getMongoOrgId(req);

    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });
    if (!folder_id) return res.status(400).json({ error: { message: "folder_id is required" } });

    const dataSource = await DataSource.findOne({ _id: req.params.id, org_id: orgId });
    if (!dataSource) return res.status(404).json({ error: { message: "Data source not found" } });

    dataSource.drive_folder_id = folder_id;
    await dataSource.save();

    res.json({
      id: dataSource._id,
      drive_folder_id: dataSource.drive_folder_id,
      sync_status: dataSource.sync_status,
    });
  } catch (err) {
    console.error("[drive] select-folder error:", err.message);
    next(err);
  }
});

// SYNC — POST /data-sources/:id/sync
router.post("/:id/sync", requireAuth, async (req, res, next) => {
  let dataSource = null;

  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    dataSource = await DataSource.findOne({ _id: req.params.id, org_id: orgId });
    if (!dataSource) return res.status(404).json({ error: { message: "Data source not found" } });

    if (!dataSource.drive_folder_id) {
      return res.status(400).json({ error: { message: "No folder selected. Call select-folder first." } });
    }

    dataSource.sync_status = "syncing";
    await dataSource.save();

    const tokens = JSON.parse(dataSource.oauth_token_enc);
    const driveFiles = await listFilesInFolder(tokens, dataSource.drive_folder_id);

    const storageDir = path.join(process.cwd(), "storage", orgId);
    fs.mkdirSync(storageDir, { recursive: true });

    let synced = 0;
    let skipped = 0;

    for (const file of driveFiles) {
      const fileType = getFileType(file.mimeType, file.name);
      if (!fileType) {
        skipped++;
        continue;
      }

      const existingDoc = await Document.findOne({ drive_file_id: file.id, org_id: orgId });
      if (existingDoc) {
        skipped++;
        continue;
      }

      try {
        const content = await downloadFile(tokens, file.id, file.mimeType);
        const fileName = fileType === "gdoc" ? `${file.name}.pdf` : file.name;
        const filePath = path.join(storageDir, `${file.id}_${fileName}`);
        fs.writeFileSync(filePath, content);

        await Document.create({
          source_id: dataSource._id,
          org_id: orgId,
          drive_file_id: file.id,
          file_name: file.name,
          file_type: fileType,
          status: "pending",
          chunk_count: 0,
        });

        synced++;
      } catch (dlErr) {
        console.error(`[drive] failed to download ${file.name}:`, dlErr.message);
      }
    }

    dataSource.sync_status = "idle";
    dataSource.last_synced_at = new Date();
    await dataSource.save();

    res.json({ synced, skipped, total_in_folder: driveFiles.length });
  } catch (err) {
    console.error("[drive] sync error:", err.message);
    if (dataSource) {
      try {
        dataSource.sync_status = "error";
        await dataSource.save();
      } catch (_) {}
    }
    next(err);
  }
});

// READ ALL — GET /data-sources
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const sources = await DataSource.find({ org_id: orgId }).select("-oauth_token_enc").lean();
    res.json({ items: sources, total: sources.length });
  } catch (err) {
    next(err);
  }
});

// UPDATE — PATCH /data-sources/:id
router.patch("/:id", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const dataSource = await DataSource.findOne({ _id: req.params.id, org_id: orgId });
    if (!dataSource) return res.status(404).json({ error: { message: "Data source not found" } });

    if (req.body.drive_folder_id !== undefined) dataSource.drive_folder_id = req.body.drive_folder_id;
    if (req.body.sync_status !== undefined) dataSource.sync_status = req.body.sync_status;

    await dataSource.save();

    res.json({ message: "Data source updated successfully", dataSource });
  } catch (err) {
    next(err);
  }
});

// DELETE — DELETE /data-sources/:id
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const dataSource = await DataSource.findOne({ _id: req.params.id, org_id: orgId });
    if (!dataSource) return res.status(404).json({ error: { message: "Data source not found" } });

    // Delete all documents and their chunks from this data source
    const docIds = await Document.find({ source_id: dataSource._id }).distinct("_id");
    await DocumentChunk.deleteMany({ document_id: { $in: docIds } });
    await Document.deleteMany({ source_id: dataSource._id });
    await dataSource.deleteOne();

    res.json({ message: "Data source and all related documents deleted successfully" });
  } catch (err) {
    next(err);
  }
});

export default router;
