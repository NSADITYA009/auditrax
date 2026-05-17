import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { DataSource } from '@/lib/models.js';

export async function POST(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const body = await request.json().catch(() => ({}));
  const { folder_id } = body;
  if (!folder_id) return Response.json({ error: { message: 'folder_id is required' } }, { status: 400 });

  const dataSource = await DataSource.findOne({ _id: id, org_id: user.org_id });
  if (!dataSource) return Response.json({ error: { message: 'Data source not found' } }, { status: 404 });

  dataSource.drive_folder_id = folder_id;
  await dataSource.save();
  return Response.json({ id: dataSource._id, drive_folder_id: dataSource.drive_folder_id, sync_status: dataSource.sync_status });
}
