import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { DataSource, Document, DocumentChunk } from '@/lib/models.js';

export async function PATCH(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const dataSource = await DataSource.findOne({ _id: id, org_id: user.org_id });
  if (!dataSource) return Response.json({ error: { message: 'Data source not found' } }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  if (body.drive_folder_id !== undefined) dataSource.drive_folder_id = body.drive_folder_id;
  if (body.sync_status !== undefined) dataSource.sync_status = body.sync_status;
  await dataSource.save();
  return Response.json({ message: 'Data source updated successfully', dataSource });
}

export async function DELETE(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const dataSource = await DataSource.findOne({ _id: id, org_id: user.org_id });
  if (!dataSource) return Response.json({ error: { message: 'Data source not found' } }, { status: 404 });

  const docIds = await Document.find({ source_id: dataSource._id }).distinct('_id');
  await DocumentChunk.deleteMany({ document_id: { $in: docIds } });
  await Document.deleteMany({ source_id: dataSource._id });
  await dataSource.deleteOne();
  return Response.json({ message: 'Data source and related documents deleted successfully' });
}
