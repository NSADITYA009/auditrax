// Dashboard routes.
// Aggregated stats for the org's dashboard view.

import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { Assessment, Evaluation, Document, DataSource } from "../models/index.js";

const router = Router();

// GET /dashboard/summary — high-level numbers for the dashboard
router.get("/summary", requireAuth, async (req, res) => {
  try {
    const orgId = req.user.org_id;

    // Latest assessment
    const latestAssessment = await Assessment.findOne({ org_id: orgId })
      .sort({ created_at: -1 })
      .lean();

    // Compliance breakdown by theme (from latest assessment)
    let byTheme = null;
    if (latestAssessment) {
      const evaluations = await Evaluation.find({
        assessment_id: latestAssessment._id,
      })
        .populate("requirement_id", "theme")
        .lean();

      byTheme = {
        organizational: { compliant: 0, partial: 0, non_compliant: 0, insufficient: 0, total: 0 },
        people: { compliant: 0, partial: 0, non_compliant: 0, insufficient: 0, total: 0 },
        physical: { compliant: 0, partial: 0, non_compliant: 0, insufficient: 0, total: 0 },
        technological: { compliant: 0, partial: 0, non_compliant: 0, insufficient: 0, total: 0 },
      };

      for (const ev of evaluations) {
        const theme = ev.requirement_id?.theme;
        if (theme && byTheme[theme]) {
          byTheme[theme].total++;
          if (ev.compliance === "compliant") byTheme[theme].compliant++;
          else if (ev.compliance === "partial") byTheme[theme].partial++;
          else if (ev.compliance === "non_compliant") byTheme[theme].non_compliant++;
          else if (ev.compliance === "insufficient_evidence") byTheme[theme].insufficient++;
        }
      }
    }

    // Document stats
    const documentsTotal = await Document.countDocuments({ org_id: orgId });
    const documentsReady = await Document.countDocuments({ org_id: orgId, status: "ready" });
    const documentsPending = await Document.countDocuments({ org_id: orgId, status: "pending" });

    // Data source info
    const dataSource = await DataSource.findOne({ org_id: orgId })
      .select("sync_status last_synced_at")
      .lean();

    // Assessment history (last 5)
    const assessmentHistory = await Assessment.find({ org_id: orgId })
      .sort({ created_at: -1 })
      .limit(5)
      .select("name status overall_score compliant_count partial_count non_compliant_count insufficient_count created_at completed_at")
      .lean();

    res.json({
      latest_assessment: latestAssessment
        ? {
            id: latestAssessment._id,
            name: latestAssessment.name,
            status: latestAssessment.status,
            score: latestAssessment.overall_score,
            compliant: latestAssessment.compliant_count,
            partial: latestAssessment.partial_count,
            non_compliant: latestAssessment.non_compliant_count,
            insufficient: latestAssessment.insufficient_count,
            completed_at: latestAssessment.completed_at,
          }
        : null,
      by_theme: byTheme,
      documents: {
        total: documentsTotal,
        ready: documentsReady,
        pending: documentsPending,
      },
      drive: {
        connected: !!dataSource,
        sync_status: dataSource?.sync_status || null,
        last_synced_at: dataSource?.last_synced_at || null,
      },
      assessment_history: assessmentHistory,
    });
  } catch (err) {
    console.error("[dashboard] summary error:", err);
    res.status(500).json({ error: { message: "Failed to fetch dashboard summary" } });
  }
});

export default router;