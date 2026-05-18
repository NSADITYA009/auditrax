import { Assessment, Evidence, Evaluation, Job } from '@/lib/models';
import { requireApiUser } from '@/lib/requireApiUser';
import { inngest } from '@/inngest/client';
import ensureDb from '@/lib/db';
import { randomUUID } from 'crypto';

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
        const evidenceDocs = await Evidence.find({ evaluation_id: evaluation._id })
          .select('_id snippet relevance_score createdAt')
          .lean();
        const confidence = Math.round((Number(evaluation.confidence_score) || 0) * 100);
        const status = evaluation.compliance || 'insufficient_evidence';
        const category = evaluation.requirement_id?.theme || 'other';

        return {
          id: evaluation._id,
          controlId: evaluation.control_id,
          title: evaluation.control_title,
          fullTitle: evaluation.control_title,
          category,
          status,
          confidence,
          confidenceLabel: `${confidence}%`,
          evidenceCount: evidenceDocs.length,
          evidenceIds: evidenceDocs.map((doc) => doc._id.toString()),
          evidence: evidenceDocs.map((doc, index) => ({
            id: doc._id.toString(),
            name: `Evidence ${index + 1}`,
            source: 'Assessment run',
            status: 'linked',
            updated: doc.createdAt ? new Date(doc.createdAt).toLocaleString() : 'Recently',
            matchedSection: doc.snippet || 'Linked evidence',
            confidence: Math.round((Number(doc.relevance_score) || 0) * 100),
            extractedText: doc.snippet || '',
          })),
          lastEvaluated: evaluation.created_at ? new Date(evaluation.created_at).toLocaleDateString() : 'Recently',
          risk: status === 'compliant' ? 'Low' : status === 'partial' ? 'Medium' : 'High',
          action: evaluation.suggested_action || 'Review assessment',
          owner: 'Unassigned',
          aiSummary: evaluation.rationale || '',
          findings: [],
          suggestions: evaluation.suggested_action ? [evaluation.suggested_action] : [],
          missingEvidence: status === 'insufficient_evidence' ? ['No relevant evidence found'] : [],
          auditTrail: evaluation.created_at ? [`${new Date(evaluation.created_at).toISOString().slice(0, 10)}: Evaluated by AI`] : [],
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
