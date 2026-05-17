import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Document, DocumentChunk } from '@/lib/models.js';

export async function GET(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const document = await Document.findOne({ _id: id, org_id: user.org_id }).lean();
  if (!document) return Response.json({ error: { message: 'Document not found' } }, { status: 404 });
  return Response.json({ document });
}

export async function PATCH(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const document = await Document.findOne({ _id: id, org_id: user.org_id });
  if (!document) return Response.json({ error: { message: 'Document not found' } }, { status: 404 });

  const body = await request.json().catch(() => ({}));
  if (body.file_name !== undefined) document.file_name = body.file_name;
  if (body.status !== undefined) document.status = body.status;
  if (body.chunk_count !== undefined) document.chunk_count = body.chunk_count;
  await document.save();

  return Response.json({ message: 'Document updated successfully', document });
}

export async function DELETE(request, { params }) {
  await ensureDb();
  const { id } = await params;
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const document = await Document.findOne({ _id: id, org_id: user.org_id });
  if (!document) return Response.json({ error: { message: 'Document not found' } }, { status: 404 });

  await DocumentChunk.deleteMany({ document_id: document._id });
  await document.deleteOne();
  return Response.json({ message: 'Document deleted successfully' });
}
