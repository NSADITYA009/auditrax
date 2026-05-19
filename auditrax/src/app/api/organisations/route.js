import ensureDb from "@/lib/db.js";
import { requireApiUser } from "@/lib/requireApiUser.js";
import { Organization, OrganizationMember, User } from "@/lib/models.js";
import { generateInviteCode } from "@/lib/invite-code.js";
import { randomBytes } from "crypto";

export async function POST(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  try {
    const body = await request.json().catch(() => ({}));
    const { name, industry, size, region, action } = body;

    // Handle invite code regeneration
    if (action === "regenerate-invite-code") {
      // Check if user is owner of the organisation
      const member = await OrganizationMember.findOne({
        org_id: user.org_id,
        user_id: user.user_id,
      }).lean();

      if (!member || member.role !== "owner") {
        return Response.json(
          {
            error: {
              message:
                "Unauthorized: Only organization owner can regenerate invite code",
            },
          },
          { status: 403 },
        );
      }

      const newInviteCode = generateInviteCode();

      const organization = await Organization.findByIdAndUpdate(
        user.org_id,
        {
          $set: {
            invite_code: newInviteCode,
            invite_code_created_at: new Date(),
          },
        },
        { new: true },
      ).lean();

      if (!organization) {
        return Response.json(
          { error: { message: "Organisation not found" } },
          { status: 404 },
        );
      }

      return Response.json({
        message: "Invite code regenerated successfully",
        invite_code: newInviteCode,
        invite_code_created_at: organization.invite_code_created_at,
      });
    }

    // Handle member role update
    if (action === "update-member-role") {
      const { member_id, role } = body;

      if (!member_id || !role) {
        return Response.json(
          { error: { message: "member_id and role are required" } },
          { status: 400 },
        );
      }

      if (!["owner", "admin"].includes(role)) {
        return Response.json(
          { error: { message: "Invalid role. Must be owner or admin" } },
          { status: 400 },
        );
      }

      // Check if requester is owner
      const requester = await OrganizationMember.findOne({
        org_id: user.org_id,
        user_id: user.user_id,
      }).lean();

      if (!requester || requester.role !== "owner") {
        return Response.json(
          {
            error: {
              message:
                "Unauthorized: Only organization owner can update member roles",
            },
          },
          { status: 403 },
        );
      }

      // Update member role
      const updated = await OrganizationMember.findByIdAndUpdate(
        member_id,
        { $set: { role } },
        { new: true },
      )
        .populate("user_id", "name email image")
        .lean();

      if (!updated) {
        return Response.json(
          { error: { message: "Member not found" } },
          { status: 404 },
        );
      }

      return Response.json({
        message: "Member role updated successfully",
        member: {
          id: updated._id,
          user_id: updated.user_id._id,
          name: updated.user_id.name,
          email: updated.user_id.email,
          role: updated.role,
        },
      });
    }

    // Handle member removal
    if (action === "remove-member") {
      const { member_id } = body;

      if (!member_id) {
        return Response.json(
          { error: { message: "member_id is required" } },
          { status: 400 },
        );
      }

      // Check if requester is owner
      const requester = await OrganizationMember.findOne({
        org_id: user.org_id,
        user_id: user.user_id,
      }).lean();

      if (!requester || requester.role !== "owner") {
        return Response.json(
          {
            error: {
              message:
                "Unauthorized: Only organization owner can remove members",
            },
          },
          { status: 403 },
        );
      }

      const memberToDelete =
        await OrganizationMember.findById(member_id).lean();
      if (
        !memberToDelete ||
        memberToDelete.org_id.toString() !== user.org_id.toString()
      ) {
        return Response.json(
          { error: { message: "Member not found" } },
          { status: 404 },
        );
      }

      // Prevent removing the owner
      if (memberToDelete.role === "owner") {
        return Response.json(
          { error: { message: "Cannot remove organization owner" } },
          { status: 400 },
        );
      }

      // Delete member record
      await OrganizationMember.findByIdAndDelete(member_id);

      // If the removed member is still pointing at this org, clear their org_id
      await User.findByIdAndUpdate(memberToDelete.user_id, {
        $unset: { org_id: 1 },
      });

      return Response.json({
        message: "Member removed successfully",
      });
    }

    // Default: Create new organization
    if (!name) {
      return Response.json(
        { error: { message: "name is required" } },
        { status: 400 },
      );
    }

    const inviteCode = generateInviteCode();

    const organization = await Organization.create({
      name,
      invite_code: inviteCode,
      invite_code_created_at: new Date(),
      created_by: user.user_id,
    });

    await User.findByIdAndUpdate(user.user_id, { org_id: organization._id });

    // Create organisation member record for the creator (as owner)
    await OrganizationMember.create({
      org_id: organization._id,
      user_id: user.user_id,
      role: "owner",
    });

    return Response.json(
      {
        message: "Organisation created successfully",
        organisation: {
          id: organization._id,
          name: organization.name,
          invite_code: inviteCode,
          created_at: organization.created_at,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Organisation operation error:", err);
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}

export async function GET(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get("action");

    if (action === "members") {
      // GET /api/organisations?action=members
      const members = await OrganizationMember.find({
        org_id: user.org_id,
      })
        .populate("user_id", "name email image")
        .sort({ created_at: -1 })
        .lean();

      return Response.json({
        members: members.map((member) => ({
          id: member._id,
          user_id: member.user_id._id,
          name: member.user_id.name,
          email: member.user_id.email,
          image: member.user_id.image,
          role: member.role,
          joined_at: member.created_at,
          invited_by: member.invited_by,
        })),
      });
    }

    if (action === "invite-code") {
      // GET /api/organisations?action=invite-code
      const organization = await Organization.findById(user.org_id).lean();
      if (!organization) {
        return Response.json(
          { error: { message: "Organisation not found" } },
          { status: 404 },
        );
      }

      return Response.json({
        invite_code: organization.invite_code,
        invite_code_created_at: organization.invite_code_created_at,
      });
    }

    // Default GET returns organization details
    const organization = await Organization.findById(user.org_id).lean();
    if (!organization) {
      return Response.json(
        { error: { message: "Organisation not found" } },
        { status: 404 },
      );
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
    console.error("Organisation fetch error:", err);
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}

export async function PATCH(request) {
  await ensureDb();
  const { user, error } = await requireApiUser(request);
  if (error) return error;

  try {
    const body = await request.json().catch(() => ({}));
    const { name } = body;

    // Check if user is owner or admin of the organisation
    const member = await OrganizationMember.findOne({
      org_id: user.org_id,
      user_id: user.user_id,
    }).lean();

    if (!member || !["owner"].includes(member.role)) {
      return Response.json(
        {
          error: {
            message:
              "Unauthorized: Only owner or admin can update organisation",
          },
        },
        { status: 403 },
      );
    }

    const updates = {};
    if (name) updates.name = name;

    const organization = await Organization.findByIdAndUpdate(
      user.org_id,
      { $set: updates },
      { new: true },
    ).lean();

    if (!organization) {
      return Response.json(
        { error: { message: "Organisation not found" } },
        { status: 404 },
      );
    }

    return Response.json({
      message: "Organisation updated successfully",
      organisation: {
        id: organization._id,
        name: organization.name,
        invite_code: organization.invite_code,
        created_at: organization.created_at,
        updated_at: organization.updated_at,
      },
    });
  } catch (err) {
    console.error("Organisation update error:", err);
    return Response.json({ error: { message: err.message } }, { status: 500 });
  }
}
