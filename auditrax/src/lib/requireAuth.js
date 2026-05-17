import ensureDb from './db.js';
import { getServerSession } from 'next-auth/next';
import { authOptions } from './auth.js';
import { User } from './models.js';

export async function requireAuthApi(req, res) {
  const session = await getServerSession(req, res, authOptions);
  const sessionEmail = session?.user?.email;
  const headerEmail = req.headers['x-user-email'];
  const email = sessionEmail || headerEmail;
  if (!email) {
    res.status(401).json({ error: { message: 'Unauthorized' } });
    return null;
  }

  await ensureDb();

  const clean = String(email).toLowerCase().trim();
  const user = await User.findOne({ email: clean }).lean();
  if (!user) {
    res.status(401).json({ error: { message: 'User not found' } });
    return null;
  }

  return {
    email: user.email,
    user_id: user._id?.toString(),
    org_id: user.org_id?.toString(),
    name: user.name,
    image: user.image,
    role: user.role,
  };
}

export default requireAuthApi;
