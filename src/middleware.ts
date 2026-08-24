import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

// Simple in-memory rate limiter (resets on server restart)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_MAX = 100; // requests per window
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }

  entry.count++;
  return true;
}

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const ip = req.ip || req.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";

  // Rate limiting for API routes
  if (path.startsWith("/api/")) {
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  // 1. Allow admin login page for unauthenticated users; redirect logged-in admin to /admin
  if (path === "/admin/login") {
    if (token?.role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
    return NextResponse.next();
  }

  // 2. Protect Admin Control Center
  if (path.startsWith("/admin")) {
    if (!token || token.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
  }

  // 3. Protect Supplier routes
  if (path.startsWith("/supplier") || path.startsWith("/dashboard/supplier")) {
    if (!token || (token.role !== "SUPPLIER" && token.role !== "ADMIN")) {
      return NextResponse.redirect(
        new URL("/login?callbackUrl=" + encodeURIComponent(path), req.url)
      );
    }
  }

  // 4. Protect Buyer Orders, Dashboard & Checkout
  if (
    (path.startsWith("/orders") ||
      path.startsWith("/dashboard/buyer") ||
      path === "/checkout") &&
    !token
  ) {
    return NextResponse.redirect(
      new URL("/login?callbackUrl=" + encodeURIComponent(path), req.url)
    );
  }

  // 5. Protect profile and settings
  if ((path === "/profile" || path.startsWith("/settings")) && !token) {
    return NextResponse.redirect(
      new URL("/login?callbackUrl=" + encodeURIComponent(path), req.url)
    );
  }

  const response = NextResponse.next();

  // Security headers added to every response
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("X-XSS-Protection", "1; mode=block");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );

  // Remove server identification
  response.headers.delete("X-Powered-By");
  response.headers.delete("Server");

  return response;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/supplier/:path*",
    "/orders/:path*",
    "/checkout",
    "/profile",
    "/settings/:path*",
    "/api/:path*",
  ],
};
