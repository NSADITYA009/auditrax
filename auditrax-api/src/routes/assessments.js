// Assessment routes.
// List assessments, get details, get per-control evaluations.


import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { Assessment, Evaluation, IsoRequirement } from "../models/index.js";

const router = Router();

// GET /assessments — list all assessments for this org
router.get("/", requireAuth, async (req, res) => {
  try {
    const items = await Assessment.find({ org_id: req.user.org_id })
      .sort({ created_at: -1 })
      .lean();

    res.json({ items, total: items.length });
  } catch (err) {
    console.error("[assessments] list error:", err);
    res.status(500).json({ error: { message: "Failed to fetch assessments" } });
  }
});

// GET /assessments/:id — single assessment with score breakdown
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const assessment = await Assessment.findOne({
      _id: req.params.id,
      org_id: req.user.org_id,
    }).lean();

    if (!assessment) {
      return res.status(404).json({ error: { message: "Assessment not found" } });
    }

    res.json(assessment);
  } catch (err) {
    console.error("[assessments] get error:", err);
    res.status(500).json({ error: { message: "Failed to fetch assessment" } });
  }
});

// GET /assessments/:id/evaluations — per-control results for an assessment
router.get("/:id/evaluations", requireAuth, async (req, res) => {
  try {
    // Verify the assessment belongs to this org
    const assessment = await Assessment.findOne({
      _id: req.params.id,
      org_id: req.user.org_id,
    });

    if (!assessment) {
      return res.status(404).json({ error: { message: "Assessment not found" } });
    }

    // Get evaluations and populate the requirement details
    const evaluations = await Evaluation.find({
      assessment_id: req.params.id,
    })
      .populate("requirement_id", "code type theme title description")
      .sort({ "requirement_id.code": 1 })
      .lean();

    // Group by compliance status for summary
    const summary = {
      compliant: 0,
      partial: 0,
      non_compliant: 0,
      insufficient_evidence: 0,
    };

    for (const ev of evaluations) {
      if (summary[ev.compliance] !== undefined) {
        summary[ev.compliance]++;
      }
    }

    res.json({
      assessment_id: req.params.id,
      evaluations,
      total: evaluations.length,
      summary,
    });
  } catch (err) {
    console.error("[assessments] evaluations error:", err);
    res.status(500).json({ error: { message: "Failed to fetch evaluations" } });
  }
});

export default router;