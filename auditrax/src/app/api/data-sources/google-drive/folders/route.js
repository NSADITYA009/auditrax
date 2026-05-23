import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { DataSource } from '@/lib/models.js';
import { listFolders } from '@/lib/googleDrive.js';

export async function GET(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const { searchParams } = new URL(request.url);
  const sourceId = searchParams.get('source_id');
  if (!sourceId) {
    return Response.json({ error: { message: 'source_id query param is required' } }, { status: 400 });
  }

  const dataSource = await DataSource.findOne({ _id: sourceId, org_id: user.org_id });
  if (!dataSource || !dataSource.oauth_token_enc) {
    return Response.json({ error: { message: 'Data source not found or no tokens stored' } }, { status: 404 });
  }

  const tokens = JSON.parse(dataSource.oauth_token_enc);
  const folders = await listFolders(tokens);
  return Response.json({ folders });
}
