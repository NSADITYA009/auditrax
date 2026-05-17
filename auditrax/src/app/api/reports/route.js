import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Report, Assessment } from '@/lib/models.js';

export async function GET(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const items = await Report.find({ org_id: user.org_id }).sort({ created_at: -1 }).lean();
  return Response.json({ items, total: items.length });
}

export async function POST(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const body = await request.json().catch(() => ({}));
  const { assessment_id, type = 'gap_analysis' } = body;
  if (!assessment_id) return Response.json({ error: { message: 'assessment_id is required' } }, { status: 400 });
  const assessment = await Assessment.findOne({ _id: assessment_id, org_id: user.org_id });
  if (!assessment) return Response.json({ error: { message: 'Assessment not found' } }, { status: 404 });

  const report = await Report.create({ assessment_id, org_id: user.org_id, type, storage_key: `reports/${assessment_id}-${type}.pdf` });
  return Response.json({ message: 'Report created successfully', report }, { status: 201 });
}
