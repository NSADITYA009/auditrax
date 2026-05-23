import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Document, DocumentChunk } from '@/lib/models.js';
import { Pinecone } from "@pinecone-database/pinecone";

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

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

export async function DELETE(request, { params }) {
  await ensureDb();

  const { id } = await params;

  const { user, error } = await requireApiUser(request);

  if (error) return error;

  const document = await Document.findOne({
    _id: id,
    org_id: user.org_id,
  });

  if (!document) {
    return Response.json(
      { error: { message: "Document not found" } },
      { status: 404 },
    );
  }

  // Get chunks first
  const chunks = await DocumentChunk.find({
    document_id: document._id,
  }).lean();

  // Extract Pinecone vector IDs
  const vectorIds = chunks
    .map((chunk) => chunk.pinecone_vector_id)
    .filter(Boolean);

  // Delete Pinecone vectors
  if (vectorIds.length > 0) {
    const index = pinecone
      .index(process.env.PINECONE_INDEX_NAME)
      .namespace(user.org_id.toString());

    await index.deleteMany(vectorIds);
  }

  // Delete MongoDB chunks
  await DocumentChunk.deleteMany({
    document_id: document._id,
  });

  // Delete MongoDB document
  await document.deleteOne();

  return Response.json({
    message: "Document deleted successfully",
  });
}
