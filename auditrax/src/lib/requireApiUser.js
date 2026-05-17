import ensureDb from '@/lib/db.js';
import { User } from '@/lib/models.js';
import { getToken } from 'next-auth/jwt';

export async function requireApiUser(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const sessionEmail = token?.email;
  const headerEmail = request.headers.get('x-user-email');
  const email = sessionEmail || headerEmail;

  if (!email) {
    return { error: new Response(JSON.stringify({ error: { message: 'Unauthorized' } }), { status: 401 }) };
  }

  await ensureDb();
  const clean = String(email).toLowerCase().trim();
  const user = await User.findOne({ email: clean }).lean();

  if (!user) {
    return { error: new Response(JSON.stringify({ error: { message: 'User not found' } }), { status: 401 }) };
  }

  return {
    user: {
      email: user.email,
      user_id: user._id?.toString(),
      org_id: user.org_id?.toString(),
      name: user.name,
      image: user.image,
      role: user.role,
    },
  };
}
