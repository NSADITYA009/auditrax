import ensureDb from "@/lib/db.js";
import { requireApiUser } from "@/lib/requireApiUser.js";
import { Organization, OrganizationMember, User } from "@/lib/models.js";

export async function POST(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  try {
    const body = await request.json().catch(() => ({}));
    const { invite_code } = body;

    if (!invite_code) {
      return Response.json(
        { error: { message: "invite_code is required" } },
        { status: 400 },
      );
    }

    const organization = await Organization.findOne({
      invite_code: invite_code.toUpperCase(),
    });
    if (!organization) {
      return Response.json(
        { error: { message: "Invalid invite code" } },
        { status: 404 },
      );
    }

    await User.findByIdAndUpdate(user.user_id, { org_id: organization._id });

    // Create organisation member record for the joining user (as admin)
    await OrganizationMember.create({
      org_id: organization._id,
      user_id: user.user_id,
      role: "admin",
      invited_by: null,
    });

    return Response.json({
      message: "Successfully joined organisation",
      organisation: {
        id: organization._id,
        name: organization.name,
        industry: organization.industry,
        size: organization.size,
        region: organization.region,
      },
    });
  } catch (err) {
    console.error("Join organisation error:", err);
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}
