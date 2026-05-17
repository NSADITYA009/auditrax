import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Assessment, Evaluation, Evidence } from '@/lib/models.js';

export async function GET(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const assessment = await Assessment.findOne({ _id: id, org_id: user.org_id })
    .select('name status overall_score compliant_count partial_count non_compliant_count insufficient_count created_at completed_at')
    .lean();
  
  if (!assessment) return Response.json({ error: { message: 'Assessment not found' } }, { status: 404 });
  
  const evaluation_count = await Evaluation.countDocuments({ assessment_id: id });
  
  return Response.json({ 
    assessment: {
      ...assessment,
      evaluation_count
    } 
  });
}

export async function PATCH(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const assessment = await Assessment.findOne({ _id: id, org_id: user.org_id });
  if (!assessment) return Response.json({ error: { message: 'Assessment not found' } }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  if (body.name !== undefined) assessment.name = body.name;
  if (body.status !== undefined) assessment.status = body.status;
  await assessment.save();
  return Response.json({ message: 'Assessment updated successfully', assessment });
}

export async function DELETE(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const assessment = await Assessment.findOne({ _id: id, org_id: user.org_id });
  if (!assessment) return Response.json({ error: { message: 'Assessment not found' } }, { status: 404 });

  const evaluationIds = await Evaluation.find({ assessment_id: assessment._id }).distinct('_id');
  await Evidence.deleteMany({ evaluation_id: { $in: evaluationIds } });
  await Evaluation.deleteMany({ assessment_id: assessment._id });
  await assessment.deleteOne();
  return Response.json({ message: 'Assessment and related evaluations deleted' });
}
