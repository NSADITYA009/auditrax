import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Assessment, Evaluation } from '@/lib/models.js';
import { normalizeEvaluationPayload } from '@/lib/evaluation-utils.js';

export async function GET(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const assessment = await Assessment.findOne({ _id: id, org_id: user.org_id });
  if (!assessment) return Response.json({ error: { message: 'Assessment not found' } }, { status: 404 });

  const evaluations = await Evaluation.find({ assessment_id: id, org_id: user.org_id })
    .select('control_id control_title compliance confidence_score rationale suggested_action evidence_used findings suggested_actions missing_evidence audit_trail ai_summary evaluation_result audit_risk confidence_label created_at evaluated_at')
    .lean();

  const summary = { 
    compliant: 0, 
    partial: 0, 
    non_compliant: 0, 
    insufficient_evidence: 0 
  };
  
  for (const ev of evaluations) {
    if (summary[ev.compliance] !== undefined) summary[ev.compliance]++;
  }

  const items = evaluations.map((evaluation) => {
    const details = normalizeEvaluationPayload(evaluation.evaluation_result || {});
    return {
      ...evaluation,
      ...details,
      evidenceUsed: evaluation.evidence_used?.length ? evaluation.evidence_used : details.evidenceUsed,
      findings: evaluation.findings?.length ? evaluation.findings : details.findings,
      suggestedActions: evaluation.suggested_actions?.length ? evaluation.suggested_actions : details.suggestedActions,
      missingEvidence: evaluation.missing_evidence?.length ? evaluation.missing_evidence : details.missingEvidence,
      auditTrail: evaluation.audit_trail?.length ? evaluation.audit_trail : details.auditTrail,
    };
  });

  return Response.json({ 
    assessment_id: id, 
    overall_score: assessment.overall_score,
    evaluations: items, 
    total: evaluations.length, 
    summary 
  });
}
