// Report routes.
// Full CRUD: Create, Read, Delete

import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/requireAuth.js";
import { Assessment, Report, User } from "../models/index.js";

const router = Router();

async function getMongoOrgId(req) {
  if (req.user?.org_id && mongoose.Types.ObjectId.isValid(req.user.org_id)) {
    return req.user.org_id.toString();
  }
  if (!req.user?.email) return null;
  const user = await User.findOne({ email: req.user.email.toLowerCase() }).lean();
  return user?.org_id?.toString() || null;
}

// CREATE — POST /reports
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const { assessment_id, type = "gap_analysis" } = req.body;
    if (!assessment_id) return res.status(400).json({ error: { message: "assessment_id is required" } });

    const assessment = await Assessment.findOne({ _id: assessment_id, org_id: orgId });
    if (!assessment) return res.status(404).json({ error: { message: "Assessment not found" } });

    const report = await Report.create({
      assessment_id,
      org_id: orgId,
      type,
      storage_key: `reports/${assessment_id}-${type}.pdf`,
    });

    res.status(201).json({ message: "Report created successfully", report });
  } catch (err) {
    next(err);
  }
});

// READ ALL — GET /reports
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const items = await Report.find({ org_id: orgId }).sort({ created_at: -1 }).lean();
    res.json({ items, total: items.length });
  } catch (err) {
    next(err);
  }
});

// READ ONE — GET /reports/:id
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const report = await Report.findOne({ _id: req.params.id, org_id: orgId }).lean();
    if (!report) return res.status(404).json({ error: { message: "Report not found" } });

    res.json({ report });
  } catch (err) {
    next(err);
  }
});

// DELETE — DELETE /reports/:id
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const report = await Report.findOne({ _id: req.params.id, org_id: orgId });
    if (!report) return res.status(404).json({ error: { message: "Report not found" } });

    await report.deleteOne();

    res.json({ message: "Report deleted successfully" });
  } catch (err) {
    next(err);
  }
});

export default router;
