import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Evaluation } from '@/lib/models.js';
import { normalizeEvaluationPayload } from '@/lib/evaluation-utils.js';

export async function GET(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const evaluation = await Evaluation.findById(id)
    .populate('requirement_id', 'code type theme title description assessment_questions expected_evidence')
    .populate('assessment_id', 'org_id name')
    .lean();

  if (!evaluation || evaluation.assessment_id?.org_id?.toString() !== user.org_id) {
    return Response.json({ error: { message: 'Evaluation not found' } }, { status: 404 });
  }

  const details = normalizeEvaluationPayload(evaluation.evaluation_result || {});
  return Response.json({
    ...evaluation,
    ...details,
    evaluationResult: {
      ...(evaluation.evaluation_result || {}),
      ...details,
    },
    evidenceUsed: evaluation.evidence_used?.length ? evaluation.evidence_used : details.evidenceUsed,
    findings: evaluation.findings?.length ? evaluation.findings : details.findings,
    suggestedActions: evaluation.suggested_actions?.length ? evaluation.suggested_actions : details.suggestedActions,
    missingEvidence: evaluation.missing_evidence?.length ? evaluation.missing_evidence : details.missingEvidence,
    auditTrail: evaluation.audit_trail?.length ? evaluation.audit_trail : details.auditTrail,
  });
}

export async function PATCH(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const evaluation = await Evaluation.findById(id).populate('assessment_id', 'org_id');
  if (!evaluation || evaluation.assessment_id?.org_id?.toString() !== user.org_id) {
    return Response.json({ error: { message: 'Evaluation not found' } }, { status: 404 });
  }

  const body = await request.json().catch(() => ({}));
  if (body.compliance !== undefined) evaluation.compliance = body.compliance;
  if (body.rationale !== undefined) evaluation.rationale = body.rationale;
  if (body.suggested_action !== undefined) evaluation.suggested_action = body.suggested_action;
  if (body.confidence_score !== undefined) evaluation.confidence_score = body.confidence_score;
  await evaluation.save();

  return Response.json({ message: 'Evaluation updated successfully', evaluation });
}
