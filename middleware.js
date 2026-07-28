import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secret = () =>
  new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret");

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "X-XSS-Protection": "1; mode=block",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

// Simple rate limiting for API routes
const apiHits = new Map();
function checkRateLimit(ip, path) {
  const key = `${ip}:${path}`;
  const now = Date.now();
  const entry = apiHits.get(key);
  if (!entry || now > entry.resetAt) {
    apiHits.set(key, { count: 1, resetAt: now + 60000 });
    return true;
  }
  entry.count++;
  return entry.count <= 60; // 60 requests per minute per IP per path
}

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  const res = NextResponse.next();

  // Apply security headers to all responses
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    res.headers.set(key, value);
  }

  // Rate limit API routes
  if (pathname.startsWith("/api/")) {
    const ip = req.headers.get("x-forwarded-for") || req.ip || "127.0.0.1";
    if (!checkRateLimit(ip, pathname)) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429 }
      );
    }
  }

  // Auth protection for /admin and /intern routes
  const needsAdmin = pathname.startsWith("/admin");
  const needsIntern = pathname.startsWith("/intern");
  if (!needsAdmin && !needsIntern) return res;

  const token = req.cookies.get("session")?.value;
  const loginUrl = new URL(
    needsAdmin ? "/login/admin" : "/login/intern",
    req.url
  );
  if (!token) return NextResponse.redirect(loginUrl);

  try {
    const { payload } = await jwtVerify(token, secret());
    if (needsAdmin && payload.role !== "ADMIN")
      return NextResponse.redirect(new URL("/intern", req.url));
    if (needsIntern && payload.role !== "INTERN")
      return NextResponse.redirect(new URL("/admin", req.url));
    return res;
  } catch {
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: ["/admin/:path*", "/intern/:path*", "/api/:path*"],
};
