import { NextResponse } from "next/server";

import { requireApiUser } from "@/lib/requireApiUser.js";
import ensureDb from "@/lib/db.js";
import { User } from "@/lib/models.js";
import { hashPassword, verifyPassword } from "@/lib/auth.js";

// Expects: { currentPassword, newPassword }
export async function POST(request) {
  try {
    const { user, error } = await requireApiUser(request);
    if (error) return error;

    const body = await request.json().catch(() => ({}));
    const currentPassword = String(body?.currentPassword ?? "");
    const newPassword = String(body?.newPassword ?? "");

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "currentPassword and newPassword are required" },
        { status: 400 }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "newPassword must be at least 8 characters" },
        { status: 400 }
      );
    }

    await ensureDb();

    const dbUser = await User.findOne({ _id: user.user_id });
    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const ok = await verifyPassword(currentPassword, dbUser.passwordHash);
    if (!ok) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
    }

    const passwordHash = await hashPassword(newPassword);
    dbUser.passwordHash = passwordHash;
    await dbUser.save();

    return NextResponse.json({ message: "Password updated" });
  } catch (err) {
    console.error("change-password error:", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

