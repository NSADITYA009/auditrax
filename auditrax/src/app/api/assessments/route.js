import { Assessment, Evaluation, Job } from '@/lib/models';
import { requireApiUser } from '@/lib/requireApiUser';
import { inngest } from '@/inngest/client';
import ensureDb from '@/lib/db';
import { randomUUID } from 'crypto';
import { normalizeEvaluationPayload, toComplianceStatus, toPercentage } from '@/lib/evaluation-utils.js';

export async function GET(request) {
  try {
    await ensureDb();
    const { user, error } = await requireApiUser(request);
    if (error) return error;

    const latestAssessment = await Assessment.findOne({ org_id: user.org_id })
      .sort({ created_at: -1 })
      .lean();

    if (!latestAssessment) {
      return Response.json({ items: [], total: 0, latestAssessment: null });
    }

    const evaluations = await Evaluation.find({ assessment_id: latestAssessment._id, org_id: user.org_id })
      .populate('requirement_id', 'theme code title')
      .sort({ created_at: -1 })
      .lean();

    const items = await Promise.all(
      evaluations.map(async (evaluation) => {
          const details = normalizeEvaluationPayload(evaluation.evaluation_result || {});
          const evidenceUsed = evaluation.evidence_used?.length ? evaluation.evidence_used : details.evidenceUsed;
          const confidence = toPercentage(evaluation.confidence_score ?? details.confidence);
          const status = evaluation.compliance || toComplianceStatus(details.status);
        const category = evaluation.requirement_id?.theme || 'other';
          const evidence = evidenceUsed.map((entry, index) => ({
            id: entry.documentId?.toString?.() || entry.chunkId?.toString?.() || `${evaluation._id}-${index}`,
            name: `Evidence ${index + 1}`,
            source: entry.source || 'Assessment run',
            status: 'linked',
            updated: evaluation.evaluated_at ? new Date(evaluation.evaluated_at).toLocaleString() : 'Recently',
            matchedSection: entry.relevance || 'Linked evidence',
            confidence: toPercentage(entry.confidence ?? evaluation.confidence_score),
            extractedText: entry.quote || '',
          }));

        return {
          id: evaluation._id,
          controlId: evaluation.control_id,
          title: evaluation.control_title,
          fullTitle: evaluation.control_title,
          category,
          status,
          confidence,
          confidenceLabel: `${confidence}%`,
            evidenceCount: evidence.length,
            evidenceIds: evidence.map((item) => item.id),
            evidence,
          lastEvaluated: evaluation.created_at ? new Date(evaluation.created_at).toLocaleDateString() : 'Recently',
            risk: details.auditRisk === 'low' ? 'Low' : details.auditRisk === 'medium' ? 'Medium' : 'High',
            action: evaluation.suggested_action || details.suggestedActions?.[0] || 'Review assessment',
          owner: 'Unassigned',
            aiSummary: evaluation.ai_summary || details.aiSummary || evaluation.rationale || '',
            evaluationResult: {
              ...(evaluation.evaluation_result || {}),
              ...details,
            },
            evidenceUsed: evaluation.evidence_used?.length ? evaluation.evidence_used : details.evidenceUsed,
            findings: evaluation.findings?.length ? evaluation.findings : details.findings,
            suggestions: evaluation.suggested_actions?.length ? evaluation.suggested_actions : details.suggestedActions,
            suggestedActions: details.suggestedActions,
            missingEvidence: evaluation.missing_evidence?.length ? evaluation.missing_evidence : details.missingEvidence,
            auditTrail: evaluation.audit_trail?.length ? evaluation.audit_trail : details.auditTrail,
        };
      })
    );

    return Response.json({ items, total: items.length, latestAssessment });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    await ensureDb();
    const { user, error } = await requireApiUser(request);
    if (error) return error;

    const body = await request.json().catch(() => ({}));
    const name = body?.standard_name || `AI Audit ${new Date().toISOString().slice(0, 10)}`;

    const runningJob = await Job.findOne({ org_id: user.org_id, status: 'running' }).lean();
    if (runningJob) {
      return Response.json(
        {
          error: 'An audit is already running',
          activeJob: {
            jobId: runningJob.jobId,
            status: runningJob.status,
            progress: runningJob.progress,
            total: runningJob.total,
          },
        },
        { status: 409 }
      );
    }

    const assessment = await Assessment.create({
      org_id: user.org_id,
      created_by: user.user_id,
      name,
      status: 'running',
      total_controls: 0,
      compliant_count: 0,
      partial_count: 0,
      non_compliant_count: 0,
      insufficient_count: 0,
      overall_score: 0,
      evidence_coverage: 0,
      confidence_floor: 0,
      high_risk_gaps: 0,
    });

    const jobId = randomUUID();

    await Job.create({
      jobId,
      org_id: user.org_id,
      assessment_id: assessment._id,
      status: 'running',
      progress: 0,
      total: 0,
    });

    await inngest.send({
      name: 'assessment/run',
      data: { jobId, assessmentId: assessment._id, orgId: user.org_id },
    });

    return Response.json(
      { assessment, jobId, assessmentId: assessment._id },
      { status: 201 }
    );
  } catch (err) {
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}
