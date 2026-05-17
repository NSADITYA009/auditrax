import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Report } from '@/lib/models.js';

export async function GET(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const report = await Report.findOne({ _id: id, org_id: user.org_id }).lean();
  if (!report) return Response.json({ error: { message: 'Report not found' } }, { status: 404 });
  return Response.json({ report });
}

export async function DELETE(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const report = await Report.findOne({ _id: id, org_id: user.org_id });
  if (!report) return Response.json({ error: { message: 'Report not found' } }, { status: 404 });
  await report.deleteOne();
  return Response.json({ message: 'Report deleted successfully' });
}
