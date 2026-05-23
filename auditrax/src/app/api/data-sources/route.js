import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { DataSource } from '@/lib/models.js';

export async function GET(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  const sources = await DataSource.find({ org_id: user.org_id }).select('-oauth_token_enc').lean();
  return Response.json({ items: sources, total: sources.length });
}
