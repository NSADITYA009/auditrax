import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getToken } from "next-auth/jwt";

import ensureDb from "@/lib/db.js";
import { normalizeWhitelistEmail, seedWhitelistedEmails } from "@/lib/email-whitelist.js";
import { User, WhitelistedEmail } from "@/lib/models.js";

const notAuthorisedResponse = NextResponse.json(
  { error: "Not authorised" },
  { status: 403 }
);

function hasValidAdminToken(request) {
  const configuredToken = process.env.ADMIN_WHITELIST_TOKEN;
  if (!configuredToken) return false;

  const authorization = request.headers.get("authorization") ?? "";
  const bearerToken = authorization.match(/^Bearer\s+(.+)$/i)?.[1]?.trim();
  const headerToken = request.headers.get("x-admin-whitelist-token")?.trim();

  return bearerToken === configuredToken || headerToken === configuredToken;
}

async function requireAdmin(request) {
  if (hasValidAdminToken(request)) {
    return {
      user: {
        email: "",
        role: "admin",
        tokenAuthenticated: true,
      },
    };
  }

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const email = normalizeWhitelistEmail(token?.email);

  if (!email) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const user = await User.findOne({ email }).lean();
  if (!user) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (user.role !== "admin" && user.role !== "owner") {
    return { error: notAuthorisedResponse };
  }

  return {
    user: {
      email: user.email,
      role: user.role,
    },
  };
}

export async function POST(request) {
  await ensureDb();
  await seedWhitelistedEmails();

  const { error } = await requireAdmin(request);
  if (error) return error;

  const body = await request.json().catch(() => ({}));
  const email = normalizeWhitelistEmail(body.email);
  const note = typeof body.note === "string" ? body.note.trim() : "";

  if (!email) {
    return NextResponse.json({ error: "email is required" }, { status: 400 });
  }

  const whitelistedEmail = await WhitelistedEmail.findOneAndUpdate(
    { email },
    {
      $set: { note },
      $setOnInsert: { id: randomUUID(), email, added_at: new Date() },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean();

  return NextResponse.json({
    id: whitelistedEmail.id || whitelistedEmail._id.toString(),
    email: whitelistedEmail.email,
    note: whitelistedEmail.note ?? "",
    added_at: whitelistedEmail.added_at,
  });
}

export async function DELETE(request) {
  await ensureDb();

  const { error, user } = await requireAdmin(request);
  if (error) return error;

  const body = await request.json().catch(() => ({}));
  const email = normalizeWhitelistEmail(body.email);

  if (!email) {
    return NextResponse.json({ error: "email is required" }, { status: 400 });
  }

  if (!user.tokenAuthenticated && email === normalizeWhitelistEmail(user.email)) {
    return NextResponse.json(
      { error: "You cannot remove your own email from the authorised list." },
      { status: 400 }
    );
  }

  const result = await WhitelistedEmail.deleteOne({ email });

  return NextResponse.json({
    email,
    removed: result.deletedCount > 0,
  });
}
