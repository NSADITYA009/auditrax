// Document routes.
// Full CRUD: Create, Read, Update, Delete
// Evidence Hub uses these to list and manage documents for the logged-in org.

import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/requireAuth.js";
import { DataSource, Document, DocumentChunk, User } from "../models/index.js";

const router = Router();

async function getMongoOrgId(req) {
  if (req.user?.org_id && mongoose.Types.ObjectId.isValid(req.user.org_id)) {
    return req.user.org_id.toString();
  }
  if (!req.user?.email) return null;
  const user = await User.findOne({ email: req.user.email.toLowerCase() }).lean();
  return user?.org_id?.toString() || null;
}

// CREATE — POST /documents
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const { file_name, file_type, source_id } = req.body;

    if (!file_name) return res.status(400).json({ error: { message: "file_name is required" } });
    if (!file_type) return res.status(400).json({ error: { message: "file_type is required" } });

    let sourceId = source_id;

    if (!sourceId) {
      let uploadSource = await DataSource.findOne({ org_id: orgId, type: "upload" });
      if (!uploadSource) {
        uploadSource = await DataSource.create({ org_id: orgId, type: "upload", sync_status: "idle" });
      }
      sourceId = uploadSource._id;
    }

    const document = await Document.create({
      source_id: sourceId,
      org_id: orgId,
      file_name,
      file_type,
      status: "pending",
      chunk_count: 0,
    });

    res.status(201).json({ message: "Document created successfully", document });
  } catch (err) {
    next(err);
  }
});

// READ ALL — GET /documents?status=ready
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const filter = { org_id: orgId };
    if (req.query.status) filter.status = req.query.status;

    const items = await Document.find(filter).sort({ created_at: -1 }).lean();
    res.json({ items, total: items.length });
  } catch (err) {
    next(err);
  }
});

// READ ONE — GET /documents/:id
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const document = await Document.findOne({ _id: req.params.id, org_id: orgId }).lean();
    if (!document) return res.status(404).json({ error: { message: "Document not found" } });

    res.json({ document });
  } catch (err) {
    next(err);
  }
});

// READ CHUNKS — GET /documents/:id/chunks
router.get("/:id/chunks", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const document = await Document.findOne({ _id: req.params.id, org_id: orgId }).lean();
    if (!document) return res.status(404).json({ error: { message: "Document not found" } });

    const chunks = await DocumentChunk.find({ document_id: document._id })
      .sort({ chunk_index: 1 })
      .lean();

    res.json({ chunks, total: chunks.length });
  } catch (err) {
    next(err);
  }
});

// UPDATE — PATCH /documents/:id
router.patch("/:id", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const document = await Document.findOne({ _id: req.params.id, org_id: orgId });
    if (!document) return res.status(404).json({ error: { message: "Document not found" } });

    if (req.body.file_name !== undefined) document.file_name = req.body.file_name;
    if (req.body.status !== undefined) document.status = req.body.status;
    if (req.body.chunk_count !== undefined) document.chunk_count = req.body.chunk_count;

    await document.save();

    res.json({ message: "Document updated successfully", document });
  } catch (err) {
    next(err);
  }
});

// DELETE — DELETE /documents/:id
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const document = await Document.findOne({ _id: req.params.id, org_id: orgId });
    if (!document) return res.status(404).json({ error: { message: "Document not found" } });

    await DocumentChunk.deleteMany({ document_id: document._id });
    await document.deleteOne();

    res.json({ message: "Document deleted successfully" });
  } catch (err) {
    next(err);
  }
});

export default router;
