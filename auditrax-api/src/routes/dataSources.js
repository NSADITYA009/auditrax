import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { DataSource, Document } from "../models/index.js";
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

// POST /data-sources/google-drive/connect
// Returns Google OAuth URL. Encodes org_id in the state parameter.
router.post("/google-drive/connect", requireAuth, (req, res) => {
  const state = Buffer.from(JSON.stringify({
    org_id: req.user.org_id,
  })).toString("base64");

  const authUrl = getAuthUrl(state);
  res.json({ auth_url: authUrl });
});

// GET /data-sources/google-drive/callback
// Google redirects here. Exchanges code for tokens, creates a data_source
// with tokens stored, redirects to frontend.
router.get("/google-drive/callback", async (req, res) => {
  try {
    const { code, state } = req.query;

    if (!code || !state) {
      return res.redirect(`${env.frontendUrl}/documents?error=missing_params`);
    }

    // Decode the state to get org_id
    const stateData = JSON.parse(Buffer.from(state, "base64").toString());
    const { org_id } = stateData;

    if (!org_id) {
      return res.redirect(`${env.frontendUrl}/documents?error=invalid_state`);
    }

    const tokens = await getTokensFromCode(code);

    // Create a data_source with tokens but no folder selected yet
    const dataSource = await DataSource.create({
      org_id,
      type: "google_drive",
      drive_folder_id: null,
      oauth_token_enc: JSON.stringify(tokens),
      sync_status: "idle",
    });

    console.log(`[drive] tokens saved for org ${org_id}, data_source ${dataSource._id}`);

    // Redirect to frontend with the data_source ID so they can pick a folder
    res.redirect(`${env.frontendUrl}/documents?drive=connected&source_id=${dataSource._id}`);
  } catch (err) {
    console.error("[drive] callback error:", err.message);
    res.redirect(`${env.frontendUrl}/documents?error=auth_failed`);
  }
});

// GET /data-sources/google-drive/folders?source_id=xxx
// Lists Drive folders using tokens from a saved data_source.
router.get("/google-drive/folders", requireAuth, async (req, res) => {
  try {
    const { source_id } = req.query;

    if (!source_id) {
      return res.status(400).json({
        error: { message: "source_id query param is required" },
      });
    }

    const dataSource = await DataSource.findOne({
      _id: source_id,
      org_id: req.user.org_id,
    });

    if (!dataSource || !dataSource.oauth_token_enc) {
      return res.status(404).json({
        error: { message: "Data source not found or no tokens stored" },
      });
    }

    const tokens = JSON.parse(dataSource.oauth_token_enc);
    const folders = await listFolders(tokens);

    res.json({ folders });
  } catch (err) {
    console.error("[drive] list folders error:", err.message);
    res.status(500).json({
      error: { message: "Failed to list Drive folders" },
    });
  }
});

// POST /data-sources/:id/select-folder
// User picks a folder. Updates the data_source with the folder ID.
// Body: { "folder_id": "abc123" }
router.post("/:id/select-folder", requireAuth, async (req, res) => {
  try {
    const { folder_id } = req.body;

    if (!folder_id) {
      return res.status(400).json({
        error: { message: "folder_id is required" },
      });
    }

    const dataSource = await DataSource.findOne({
      _id: req.params.id,
      org_id: req.user.org_id,
    });

    if (!dataSource) {
      return res.status(404).json({
        error: { message: "Data source not found" },
      });
    }

    dataSource.drive_folder_id = folder_id;
    await dataSource.save();

    console.log(`[drive] folder ${folder_id} selected for data_source ${dataSource._id}`);

    res.json({
      id: dataSource._id,
      drive_folder_id: dataSource.drive_folder_id,
      sync_status: dataSource.sync_status,
    });
  } catch (err) {
    console.error("[drive] select-folder error:", err.message);
    res.status(500).json({
      error: { message: "Failed to save folder selection" },
    });
  }
});

// POST /data-sources/:id/sync
// Syncs files from the connected Drive folder into the system.
router.post("/:id/sync", requireAuth, async (req, res) => {
  try {
    const dataSource = await DataSource.findOne({
      _id: req.params.id,
      org_id: req.user.org_id,
    });

    if (!dataSource) {
      return res.status(404).json({
        error: { message: "Data source not found" },
      });
    }

    if (!dataSource.drive_folder_id) {
      return res.status(400).json({
        error: { message: "No folder selected. Call select-folder first." },
      });
    }

    dataSource.sync_status = "syncing";
    await dataSource.save();

    const tokens = JSON.parse(dataSource.oauth_token_enc);
    const driveFiles = await listFilesInFolder(tokens, dataSource.drive_folder_id);

    // Create storage directory
    const storageDir = path.join(process.cwd(), "storage", req.user.org_id.toString());
    fs.mkdirSync(storageDir, { recursive: true });

    let synced = 0;
    let skipped = 0;

    for (const file of driveFiles) {
      const fileType = getFileType(file.mimeType, file.name);

      if (!fileType) {
        skipped++;
        continue;
      }

      const existingDoc = await Document.findOne({
        drive_file_id: file.id,
        org_id: req.user.org_id,
      });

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
          org_id: req.user.org_id,
          drive_file_id: file.id,
          file_name: file.name,
          file_type: fileType,
          status: "pending",
          chunk_count: 0,
        });

        synced++;
        console.log(`[drive] synced: ${file.name} (${fileType})`);
      } catch (dlErr) {
        console.error(`[drive] failed to download ${file.name}:`, dlErr.message);
      }
    }

    dataSource.sync_status = "idle";
    dataSource.last_synced_at = new Date();
    await dataSource.save();

    console.log(`[drive] sync complete: ${synced} synced, ${skipped} skipped`);

    res.json({
      synced,
      skipped,
      total_in_folder: driveFiles.length,
    });
  } catch (err) {
    console.error("[drive] sync error:", err.message);

    try {
      await DataSource.findByIdAndUpdate(req.params.id, { sync_status: "error" });
    } catch (_) {}

    res.status(500).json({
      error: { message: "Sync failed: " + err.message },
    });
  }
});

// GET /data-sources
router.get("/", requireAuth, async (req, res) => {
  try {
    const sources = await DataSource.find({ org_id: req.user.org_id })
      .select("-oauth_token_enc")
      .lean();

    res.json({ items: sources, total: sources.length });
  } catch (err) {
    res.status(500).json({
      error: { message: "Failed to fetch data sources" },
    });
  }
});

export default router;