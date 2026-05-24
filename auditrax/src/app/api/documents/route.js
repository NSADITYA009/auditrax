import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Document, DataSource } from '@/lib/models.js';
import { inngest } from '@/inngest/client.js';

const allowedFileTypes = ['pdf', 'docx', 'txt'];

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

  try {
    const form = await request.formData();
    const file = form.get('file');
    const file_name = form.get('file_name') || file?.name;
    const file_type_input = normalizeFileType(form.get('file_type')) || (file?.type ? getFileTypeFromMime(file.type) : null);
    const file_type_from_name = getFileTypeFromName(file_name);
    
    if (!file_name) return Response.json({ error: { message: 'file_name is required' } }, { status: 400 });
    if (!file_type_from_name) {
      return Response.json({ error: { message: `file must be one of: ${allowedFileTypes.join(', ')}` } }, { status: 400 });
    }
    if (!file_type_input) return Response.json({ error: { message: 'file_type is required' } }, { status: 400 });

    if (!allowedFileTypes.includes(file_type_input) || file_type_input !== file_type_from_name) {
      return Response.json({ error: { message: `file_type must match one of: ${allowedFileTypes.join(', ')}` } }, { status: 400 });
    }

    let uploadSource = await DataSource.findOne({ org_id: user.org_id, type: 'upload' });
    if (!uploadSource) {
      uploadSource = await DataSource.create({
        org_id: user.org_id,
        type: 'upload',
        sync_status: 'idle',
      });
    }

    const document = await Document.create({
      source_id: uploadSource._id,
      org_id: user.org_id,
      file_name,
      file_type: file_type_input,
      status: 'pending',
      chunk_count: 0,
    });

    // Trigger Inngest document processing workflow
    await inngest.send({
      name: 'document/process',
      data: {
        documentId: document._id.toString(),
        orgId: user.org_id.toString(),
        fileBuffer: file ? Buffer.from(await file.arrayBuffer()).toString('base64') : null,
      },
    });

    return Response.json({ document }, { status: 201 });
  } catch (err) {
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}

function getFileTypeFromMime(mimeType) {
  const mimeMap = {
    'application/pdf': 'pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    'text/plain': 'txt',
  };
  return mimeMap[mimeType] || null;
}

function getFileTypeFromName(fileName) {
  const extension = String(fileName ?? '').toLowerCase().split('.').pop();
  return allowedFileTypes.includes(extension) ? extension : null;
}

function normalizeFileType(fileType) {
  return String(fileType ?? '').trim().toLowerCase();
}
