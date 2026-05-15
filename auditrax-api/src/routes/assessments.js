// Assessment routes.
// Full CRUD: Create, Read, Update, Delete
// POST currently creates mock control-level results so the frontend can integrate now.
// Later, replace the mock result creation with the real LLM/RAG pipeline.

import { Router } from "express";
import mongoose from "mongoose";
import { requireAuth } from "../middleware/requireAuth.js";
import { Assessment, Evaluation, Evidence, IsoRequirement, User } from "../models/index.js";

const router = Router();

async function getMongoContext(req) {
  let orgId = null;
  let userId = null;

  if (req.user?.org_id && mongoose.Types.ObjectId.isValid(req.user.org_id)) {
    orgId = req.user.org_id.toString();
  }
  if (req.user?.user_id && mongoose.Types.ObjectId.isValid(req.user.user_id)) {
    userId = req.user.user_id.toString();
  }

  if ((!orgId || !userId) && req.user?.email) {
    const user = await User.findOne({ email: req.user.email.toLowerCase() }).lean();
    if (user) {
      orgId = user.org_id?.toString();
      userId = user._id?.toString();
    }
  }

  return { orgId, userId };
}

// CREATE — POST /assessments
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { orgId, userId } = await getMongoContext(req);
    if (!orgId || !userId) {
      return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });
    }

    const name = req.body?.name || `ISO 27001 Assessment ${new Date().toISOString().slice(0, 10)}`;
    const requirementIds = Array.isArray(req.body?.requirement_ids) ? req.body.requirement_ids : null;

    const requirementFilter = requirementIds?.length ? { _id: { $in: requirementIds } } : {};
    const requirements = await IsoRequirement.find(requirementFilter).sort({ code: 1 }).lean();

    const assessment = await Assessment.create({
      org_id: orgId,
      created_by: userId,
      name,
      status: "running",
    });

    const statuses = ["compliant", "partial", "non_compliant", "insufficient_evidence"];
    const counts = { compliant: 0, partial: 0, non_compliant: 0, insufficient_evidence: 0 };

    const evaluations = requirements.map((requirement, index) => {
      const compliance = statuses[index % statuses.length];
      counts[compliance]++;
      return {
        assessment_id: assessment._id,
        requirement_id: requirement._id,
        compliance,
        confidence_score: compliance === "insufficient_evidence" ? 0.35 : 0.75,
        rationale: `MVP mock result for ${requirement.code}. Replace this with LLM/RAG evaluation later.`,
        suggested_action:
          compliance === "compliant"
            ? "Maintain current evidence and review periodically."
            : "Upload stronger supporting evidence and re-run the assessment.",
      };
    });

    if (evaluations.length) await Evaluation.insertMany(evaluations);

    const total = requirements.length || 1;
    assessment.status = "completed";
    assessment.compliant_count = counts.compliant;
    assessment.partial_count = counts.partial;
    assessment.non_compliant_count = counts.non_compliant;
    assessment.insufficient_count = counts.insufficient_evidence;
    assessment.overall_score = Math.round(((counts.compliant + counts.partial * 0.5) / total) * 100);
    assessment.completed_at = new Date();
    await assessment.save();

    res.status(201).json({ message: "Assessment created successfully", assessment });
  } catch (err) {
    next(err);
  }
});

// READ ALL — GET /assessments
router.get("/", requireAuth, async (req, res, next) => {
  try {
    const { orgId } = await getMongoContext(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const items = await Assessment.find({ org_id: orgId }).sort({ created_at: -1 }).lean();
    res.json({ items, total: items.length });
  } catch (err) {
    next(err);
  }
});

// READ ONE — GET /assessments/:id
router.get("/:id", requireAuth, async (req, res, next) => {
  try {
    const { orgId } = await getMongoContext(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const assessment = await Assessment.findOne({ _id: req.params.id, org_id: orgId }).lean();
    if (!assessment) return res.status(404).json({ error: { message: "Assessment not found" } });

    res.json({ assessment });
  } catch (err) {
    next(err);
  }
});

// READ EVALUATIONS — GET /assessments/:id/evaluations
router.get("/:id/evaluations", requireAuth, async (req, res, next) => {
  try {
    const { orgId } = await getMongoContext(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const assessment = await Assessment.findOne({ _id: req.params.id, org_id: orgId });
    if (!assessment) return res.status(404).json({ error: { message: "Assessment not found" } });

    const evaluations = await Evaluation.find({ assessment_id: req.params.id })
      .populate("requirement_id", "code type theme title description")
      .lean();

    const summary = { compliant: 0, partial: 0, non_compliant: 0, insufficient_evidence: 0 };
    for (const ev of evaluations) {
      if (summary[ev.compliance] !== undefined) summary[ev.compliance]++;
    }

    res.json({ assessment_id: req.params.id, evaluations, total: evaluations.length, summary });
  } catch (err) {
    next(err);
  }
});

// UPDATE — PATCH /assessments/:id
router.patch("/:id", requireAuth, async (req, res, next) => {
  try {
    const { orgId } = await getMongoContext(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const assessment = await Assessment.findOne({ _id: req.params.id, org_id: orgId });
    if (!assessment) return res.status(404).json({ error: { message: "Assessment not found" } });

    // Only allow updating name and status
    if (req.body.name !== undefined) assessment.name = req.body.name;
    if (req.body.status !== undefined) assessment.status = req.body.status;

    await assessment.save();

    res.json({ message: "Assessment updated successfully", assessment });
  } catch (err) {
    next(err);
  }
});

// DELETE — DELETE /assessments/:id
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const { orgId } = await getMongoContext(req);
    if (!orgId) return res.status(400).json({ error: { message: "User is not synced with MongoDB" } });

    const assessment = await Assessment.findOne({ _id: req.params.id, org_id: orgId });
    if (!assessment) return res.status(404).json({ error: { message: "Assessment not found" } });

    // Delete all evaluations and their evidence for this assessment
    const evaluationIds = await Evaluation.find({ assessment_id: assessment._id }).distinct("_id");
    await Evidence.deleteMany({ evaluation_id: { $in: evaluationIds } });
    await Evaluation.deleteMany({ assessment_id: assessment._id });
    await assessment.deleteOne();

    res.json({ message: "Assessment and all related evaluations deleted successfully" });
  } catch (err) {
    next(err);
  }
});

export default router;
