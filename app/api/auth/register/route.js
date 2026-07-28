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
    const {
      name,
      email,
      password,
      college,
      reference,
      branch,
      mobileNo,
      areaOfInterest,
      startingDate,
      endingDate,
      department,
    } = body;

    if (!name || !email || !password)
      return NextResponse.json(
        { error: "Name, email, and password are required." },
        { status: 400 }
      );

    if (password.length < 6)
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );

    const cleanEmail = sanitizeInput(email).toLowerCase().trim();
    const exists = await User.findOne({ email: cleanEmail });
    if (exists)
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );

    const user = await User.create({
      name: sanitizeInput(name),
      email: cleanEmail,
      password: bcrypt.hashSync(password, 10),
      role: "INTERN",
      college: sanitizeInput(college || ""),
      reference: sanitizeInput(reference || ""),
      branch: sanitizeInput(branch || ""),
      mobileNo: sanitizeInput(mobileNo || ""),
      areaOfInterest: sanitizeInput(areaOfInterest || ""),
      startingDate: startingDate ? new Date(startingDate) : null,
      endingDate: endingDate ? new Date(endingDate) : null,
      department: sanitizeInput(department || "General"),
    });

    await createSession(user);
    return NextResponse.json(
      { role: user.role, name: user.name },
      { status: 201 }
    );
  } catch (e) {
    console.error("Register error:", e);
    return NextResponse.json(
      { error: "Something went wrong. Try again." },
      { status: 500 }
    );
  }
}
