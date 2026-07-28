import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/lib/models/User";
import { getSession, createSession } from "@/lib/auth";
import { sanitizeInput } from "@/lib/security";

export async function POST(req) {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    await connectDB();
    const { currentPassword, email, password } = await req.json();

    if (!currentPassword)
      return NextResponse.json(
        { error: "Current password is required." },
        { status: 400 }
      );

    const user = await User.findById(session.sub);
    if (!user)
      return NextResponse.json({ error: "User not found." }, { status: 404 });

    if (!bcrypt.compareSync(currentPassword, user.password))
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 401 }
      );

    const updates = {};

    if (email && email !== user.email) {
      const cleanEmail = sanitizeInput(email).toLowerCase().trim();
      if (!cleanEmail)
        return NextResponse.json(
          { error: "Please provide a valid email address." },
          { status: 400 }
        );

      const existing = await User.findOne({
        email: cleanEmail,
        _id: { $ne: session.sub },
      });
      if (existing)
        return NextResponse.json(
          { error: "This email is already in use." },
          { status: 409 }
        );

      updates.email = cleanEmail;
    }

    if (password) {
      if (password.length < 6)
        return NextResponse.json(
          { error: "Password must be at least 6 characters." },
          { status: 400 }
        );
      updates.password = bcrypt.hashSync(password, 10);
    }

    if (Object.keys(updates).length === 0)
      return NextResponse.json(
        { error: "No changes were submitted." },
        { status: 400 }
      );

    const updatedUser = await User.findByIdAndUpdate(
      session.sub,
      updates,
      { new: true }
    ).select("-password").lean();

    if (!updatedUser)
      return NextResponse.json({ error: "Failed to update user." }, { status: 500 });

    await createSession(updatedUser);

    return NextResponse.json({
      user: {
        ...updatedUser,
        _id: updatedUser._id.toString(),
      },
    });
  } catch (e) {
    console.error("Auth update error:", e);
    return NextResponse.json(
      { error: "Failed to update login details." },
      { status: 500 }
    );
  }
}
