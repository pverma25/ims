import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/ims/lib/mongodb";
import User from "@/ims/lib/models/User";
import { createSession } from "@/ims/lib/auth";
import { sanitizeInput } from "@/ims/lib/security";

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const { email, password, role } = body;

    if (!email || !password)
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );

    const user = await User.findOne({
      email: sanitizeInput(email).toLowerCase().trim(),
    });
    if (!user || !bcrypt.compareSync(password, user.password))
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );

    if (role && user.role !== role)
      return NextResponse.json(
        {
          error: `This account is registered as ${user.role.toLowerCase()}. Use the ${user.role.toLowerCase()} portal.`,
        },
        { status: 403 }
      );

    await createSession(user);
    return NextResponse.json({ role: user.role, name: user.name });
  } catch (e) {
    console.error("Login error:", e);
    return NextResponse.json(
      { error: "Something went wrong. Try again." },
      { status: 500 }
    );
  }
}
