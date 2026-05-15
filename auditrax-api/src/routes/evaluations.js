// Evaluation routes.
// Read single evaluation with evidence + Update (human override)

import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/requireAuth.js";
import { Evaluation, Evidence, Assessment, User } from "../models/index.js";

const router = Router();

async function getMongoOrgId(req) {
  if (req.user?.org_id && mongoose.Types.ObjectId.isValid(req.user.org_id)) {
    return req.user.org_id.toString();
  }
  if (!req.user?.email) return null;
  const user = await User.findOne({ email: req.user.email.toLowerCase() }).lean();
  return user?.org_id?.toString() || null;
}

// READ — GET /evaluations/:id
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const evaluation = await Evaluation.findById(req.params.id)
      .populate("requirement_id", "code type theme title description assessment_questions expected_evidence")
      .populate("assessment_id", "org_id name")
      .lean();

    if (!evaluation) {
      return res.status(404).json({ error: { message: "Evaluation not found" } });
    }

    // Verify this evaluation belongs to the user's org
    if (evaluation.assessment_id?.org_id?.toString() !== orgId) {
      return res.status(404).json({ error: { message: "Evaluation not found" } });
    }

    // Get linked evidence
    const evidence = await Evidence.find({ evaluation_id: req.params.id })
      .populate("document_id", "file_name file_type")
      .lean();

    res.json({
      ...evaluation,
      evidence,
    });
  } catch (err) {
    console.error("[evaluations] get error:", err);
    next(err);
  }
});

// UPDATE — PATCH /evaluations/:id (human override of AI verdict)
router.patch("/:id", requireAuth, async (req, res, next) => {
  try {
    const orgId = await getMongoOrgId(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const evaluation = await Evaluation.findById(req.params.id)
      .populate("assessment_id", "org_id");

    if (!evaluation) {
      return res.status(404).json({ error: { message: "Evaluation not found" } });
    }

    if (evaluation.assessment_id?.org_id?.toString() !== orgId) {
      return res.status(404).json({ error: { message: "Evaluation not found" } });
    }

    // Allow updating compliance status, rationale, and suggested action
    if (req.body.compliance !== undefined) evaluation.compliance = req.body.compliance;
    if (req.body.rationale !== undefined) evaluation.rationale = req.body.rationale;
    if (req.body.suggested_action !== undefined) evaluation.suggested_action = req.body.suggested_action;
    if (req.body.confidence_score !== undefined) evaluation.confidence_score = req.body.confidence_score;

    await evaluation.save();

    res.json({ message: "Evaluation updated successfully", evaluation });
  } catch (err) {
    console.error("[evaluations] update error:", err);
    next(err);
  }
});

export default router;
