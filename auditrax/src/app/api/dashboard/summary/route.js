import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Assessment, AssessmentSummary, Document, DataSource, Evidence, Evaluation, Job } from '@/lib/models.js';

export async function GET(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const latestSummary = await AssessmentSummary.findOne({ org_id: user.org_id, status: 'completed' })
    .sort({ created_at: -1 })
    .lean();

  const latestAssessmentId = latestSummary?.assessment_id ?? null;
  const latestAssessment = latestAssessmentId
    ? await Assessment.findOne({ _id: latestAssessmentId, org_id: user.org_id })
        .select('name status total_controls overall_score compliant_count partial_count non_compliant_count insufficient_count evidence_coverage confidence_floor high_risk_gaps completed_at')
        .lean()
    : await Assessment.findOne({ org_id: user.org_id })
        .sort({ created_at: -1 })
        .select('name status total_controls overall_score compliant_count partial_count non_compliant_count insufficient_count evidence_coverage confidence_floor high_risk_gaps completed_at')
        .lean();

  const effectiveAssessmentId = latestAssessmentId ?? latestAssessment?._id ?? null;

  const activeJob = await Job.findOne({ org_id: user.org_id, status: 'running' })
    .sort({ created_at: -1 })
    .lean();

  const byTheme = latestSummary?.by_theme ?? null;

  const documentsTotal = await Document.countDocuments({ org_id: user.org_id });
  const documentsReady = await Document.countDocuments({ org_id: user.org_id, status: 'ready' });
  const documentsPending = await Document.countDocuments({ org_id: user.org_id, status: 'pending' });
  const dataSource = await DataSource.findOne({ org_id: user.org_id }).select('sync_status last_synced_at').lean();
  const assessmentHistory = await Assessment.find({ org_id: user.org_id })
    .sort({ created_at: -1 })
    .limit(5)
    .select('name status total_controls overall_score compliant_count partial_count non_compliant_count insufficient_count evidence_coverage confidence_floor high_risk_gaps created_at completed_at')
    .lean();

    const recentAssessments = effectiveAssessmentId
    ? await Evaluation.find({ assessment_id: effectiveAssessmentId, org_id: user.org_id })
        .sort({ created_at: -1 })
        .limit(5)
        .select('control_id control_title compliance confidence_score created_at')
        .lean()
    : [];

  const recentAssessmentRows = await Promise.all(
    recentAssessments.map(async (evaluation) => {
      const evidenceCount = await Evidence.countDocuments({ evaluation_id: evaluation._id });
      const status = evaluation.compliance || 'insufficient_evidence';
      return {
        id: evaluation._id,
        controlId: evaluation.control_id,
        fullTitle: evaluation.control_title,
        status,
        evidenceCount,
        confidenceLabel: `${Math.round((Number(evaluation.confidence_score) || 0) * 100)}%`,
        lastEvaluated: evaluation.created_at ? new Date(evaluation.created_at).toLocaleDateString() : 'Recently',
      };
    })
  );

  const recentActivity = [];
  if (activeJob) {
    recentActivity.push({
      title: 'Audit in progress',
      detail: `Job ${activeJob.jobId} is ${Math.round(activeJob.total > 0 ? (activeJob.progress / activeJob.total) * 100 : 0)}% complete`,
      time: 'Now',
    });
  }
  if (latestAssessment) {
    recentActivity.push({
      title: latestAssessment.status === 'completed' ? 'Audit completed' : 'Latest assessment updated',
      detail: `${latestAssessment.compliant_count ?? 0} compliant, ${latestAssessment.non_compliant_count ?? 0} non-compliant controls`,
      time: latestAssessment.completed_at ? new Date(latestAssessment.completed_at).toLocaleDateString() : 'Recently',
    });
  }
  recentActivity.push({
    title: 'Summary cache refreshed',
    detail: 'Dashboard metrics are served from cached assessment summary records.',
    time: 'Recently',
  });

  return Response.json({
    latest_assessment: latestAssessment
      ? {
          id: latestAssessment._id,
          name: latestAssessment.name,
          status: latestAssessment.status,
          total_controls: latestAssessment.total_controls ?? 0,
          score: latestAssessment.overall_score,
          compliant: latestAssessment.compliant_count,
          partial: latestAssessment.partial_count,
          non_compliant: latestAssessment.non_compliant_count,
          insufficient: latestAssessment.insufficient_count,
          evidence_coverage: latestAssessment.evidence_coverage ?? 0,
          confidence_floor: latestAssessment.confidence_floor ?? 0,
          high_risk_gaps: latestAssessment.high_risk_gaps ?? 0,
          completed_at: latestAssessment.completed_at,
        }
      : null,
    active_job: activeJob
      ? {
          jobId: activeJob.jobId,
          status: activeJob.status,
          progress: activeJob.progress,
          total: activeJob.total,
          completionPercent: activeJob.total > 0 ? Math.round((activeJob.progress / activeJob.total) * 1000) / 10 : 0,
          createdAt: activeJob.created_at,
        }
      : null,
    by_theme: byTheme,
    documents: { total: documentsTotal, ready: documentsReady, pending: documentsPending },
    drive: { connected: !!dataSource, sync_status: dataSource?.sync_status || null, last_synced_at: dataSource?.last_synced_at || null },
    assessment_history: assessmentHistory,
    recent_assessments: recentAssessmentRows,
    recent_activity: recentActivity,
  });
}
