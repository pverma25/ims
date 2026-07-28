import { NextResponse } from "next/server";
import { connectDB } from "@/ims/lib/mongodb";
import User from "@/ims/lib/models/User";
import { getSession } from "@/ims/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session)
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });

  try {
    await connectDB();
    const user = await User.findById(session.sub).select("-password").lean();
    if (!user)
      return NextResponse.json({ error: "User not found." }, { status: 404 });

    return NextResponse.json({
      user: {
        ...user,
        _id: user._id.toString(),
      },
    });
  } catch (e) {
    console.error("Me error:", e);
    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
