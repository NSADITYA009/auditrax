import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Evaluation, Evidence } from '@/lib/models.js';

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

  const evidence = await Evidence.find({ evaluation_id: id }).populate('document_id', 'file_name file_type').lean();
  return Response.json({ ...evaluation, evidence });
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
