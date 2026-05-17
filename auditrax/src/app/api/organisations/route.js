import ensureDb from '@/lib/db.js';
import { requireApiUser } from '@/lib/requireApiUser.js';
import { Organization, User } from '@/lib/models.js';
import { randomBytes } from 'crypto';

function generateInviteCode() {
  return randomBytes(4).toString('hex').toUpperCase();
}

export async function POST(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  try {
    const body = await request.json().catch(() => ({}));
    const { name, industry, size, region } = body;

    if (!name) return Response.json({ error: { message: 'name is required' } }, { status: 400 });
    if (!industry) return Response.json({ error: { message: 'industry is required' } }, { status: 400 });
    if (!size) return Response.json({ error: { message: 'size is required' } }, { status: 400 });
    if (!region) return Response.json({ error: { message: 'region is required' } }, { status: 400 });

    const inviteCode = generateInviteCode();

    const organization = await Organization.create({
      name,
      industry,
      size,
      region,
      invite_code: inviteCode,
      created_by: user.id,
    });

    await User.findByIdAndUpdate(user.id, { org_id: organization._id });

    return Response.json(
      {
        message: 'Organisation created successfully',
        organisation: {
          id: organization._id,
          name: organization.name,
          invite_code: inviteCode,
          created_at: organization.created_at,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Organisation creation error:', err);
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}

export async function GET(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  try {
    const organization = await Organization.findById(user.org_id).lean();
    if (!organization) {
      return Response.json({ error: { message: 'Organisation not found' } }, { status: 404 });
    }

    return Response.json({
      organisation: {
        id: organization._id,
        name: organization.name,
        industry: organization.industry,
        size: organization.size,
        region: organization.region,
        invite_code: organization.invite_code,
        created_at: organization.created_at,
      },
    });
  } catch (err) {
    console.error('Organisation fetch error:', err);
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}
