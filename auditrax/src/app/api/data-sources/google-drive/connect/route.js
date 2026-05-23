import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { getAuthUrl } from '@/lib/googleDrive.js';

export async function POST(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  const state = Buffer.from(JSON.stringify({ org_id: user.org_id, email: user.email })).toString('base64');
  const authUrl = getAuthUrl(state);
  return Response.json({ auth_url: authUrl });
}
