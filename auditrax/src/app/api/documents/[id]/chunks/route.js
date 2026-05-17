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

  const chunks = await DocumentChunk.find({ document_id: document._id }).sort({ chunk_index: 1 }).lean();
  return Response.json({ chunks, total: chunks.length });
}
