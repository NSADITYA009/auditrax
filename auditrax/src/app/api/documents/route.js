import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Document, DataSource } from '@/lib/models.js';

export async function GET(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const status = request.nextUrl.searchParams.get('status');
  const filter = { org_id: user.org_id };
  if (status) filter.status = status;

  const items = await Document.find(filter).sort({ created_at: -1 }).lean();
  return Response.json({ items, total: items.length });
}

export async function POST(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const body = await request.json().catch(() => ({}));
  const { file_name, file_type, source_id } = body;
  if (!file_name) return Response.json({ error: { message: 'file_name is required' } }, { status: 400 });
  if (!file_type) return Response.json({ error: { message: 'file_type is required' } }, { status: 400 });

  let sourceId = source_id;
  if (!sourceId) {
    let uploadSource = await DataSource.findOne({ org_id: user.org_id, type: 'upload' });
    if (!uploadSource) uploadSource = await DataSource.create({ org_id: user.org_id, type: 'upload', sync_status: 'idle' });
    sourceId = uploadSource._id;
  }

  const document = await Document.create({
    source_id: sourceId,
    org_id: user.org_id,
    file_name,
    file_type,
    status: 'pending',
    chunk_count: 0,
  });

  return Response.json({ message: 'Document created successfully', document }, { status: 201 });
}
