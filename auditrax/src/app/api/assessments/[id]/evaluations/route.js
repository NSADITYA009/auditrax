import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Assessment, Evaluation } from '@/lib/models.js';

export async function GET(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const assessment = await Assessment.findOne({ _id: id, org_id: user.org_id });
  if (!assessment) return Response.json({ error: { message: 'Assessment not found' } }, { status: 404 });

  const evaluations = await Evaluation.find({ assessment_id: id, org_id: user.org_id })
    .select('control_id control_title compliance confidence_score rationale suggested_action created_at')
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

  return Response.json({ 
    assessment_id: id, 
    overall_score: assessment.overall_score,
    evaluations, 
    total: evaluations.length, 
    summary 
  });
}
