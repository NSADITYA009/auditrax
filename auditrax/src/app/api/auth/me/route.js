import { requireApiUser } from '@/lib/requireApiUser.js';

export async function GET(request) {
  const { user, error } = await requireApiUser(request);
  if (error) return error;
  return Response.json({ user });
}
