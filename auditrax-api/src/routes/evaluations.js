// Evaluation routes.
// Get single evaluation detail with evidence.

import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { Evaluation, Evidence, Assessment } from "../models/index.js";

const router = Router();

// GET /evaluations/:id — single evaluation with evidence
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id)
      .populate("requirement_id", "code type theme title description assessment_questions expected_evidence")
      .populate("assessment_id", "org_id name")
      .lean();

    if (!evaluation) {
      return res.status(404).json({ error: { message: "Evaluation not found" } });
    }

    // Verify this evaluation belongs to the user's org
    if (evaluation.assessment_id?.org_id?.toString() !== req.user.org_id) {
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
    res.status(500).json({ error: { message: "Failed to fetch evaluation" } });
  }
});

export default router;