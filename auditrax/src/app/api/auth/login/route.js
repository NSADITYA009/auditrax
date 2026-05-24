import { NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import ensureDb from "@/lib/db.js";
import { isEmailWhitelisted } from "@/lib/email-whitelist.js";
import { User } from "@/lib/models.js";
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

    const { email, name, password } = validation.data;
    const cleanEmail = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: cleanEmail });

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 409 }
      );
    }

    const canCreateAccount = await isEmailWhitelisted(cleanEmail);
    if (!canCreateAccount) {
      return NextResponse.json(
        { error: "This email is not authorised to create an account." },
        { status: 403 }
      );
    }

    const passwordHash = await hashPassword(password);

    const user = await User.create({
      email: cleanEmail,
      name,
      passwordHash,
    });

    return NextResponse.json(
      {
        message: "Signup successful",
        user: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          org_id: null,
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
