import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import ensureDb from "@/lib/db.js";
import { Organization, User } from "@/lib/models.js";
import { signupSchema } from "@/lib/validators";

export async function POST(request) {
  try {
    await ensureDb();
    const body = await request.json();

    const validation = signupSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid input", details: validation.error.errors },
        { status: 400 }
      );
    }

    const { email, name, organisationName, password } = validation.data;
    const cleanEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: cleanEmail });

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const organisation = await Organization.create({
      name: organisationName,
    });

    const user = await User.create({
      email: cleanEmail,
      name,
      passwordHash,
      org_id: organisation._id,
    });

    return NextResponse.json(
      {
        message: "Signup successful",
        user: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          org_id: user.org_id.toString(),
          created_at: user.created_at,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup error:", error);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
