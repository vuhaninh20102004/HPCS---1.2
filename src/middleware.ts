import { NextResponse } from "next/server";
import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

export default NextAuth(authConfig).auth((request) => {
  const token = request.auth; // Contains the session token/user
  const pathname = request.nextUrl.pathname;
  const isApiRoute = pathname.startsWith("/api/");
  const isAdminOnlyApi =
    pathname.startsWith("/api/payments/sync") ||
    (pathname.startsWith("/api/parking-rates") && request.method === "PATCH");

  const isAuthRoute = pathname.startsWith("/login");

  if (isAuthRoute) {
    if (token) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next(); // let them see the login page
  }

  // Not an auth route, and NOT logged in
  if (!token) {
    if (isApiRoute) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    let from = request.nextUrl.pathname;
    if (request.nextUrl.search) {
      from += request.nextUrl.search;
    }
    return NextResponse.redirect(
      new URL(`/login?from=${encodeURIComponent(from)}`, request.url)
    );
  }

  // NOTE: In NextAuth v5, request.auth can be the JWT token or Session depending on context
  if (isAdminOnlyApi) {
    const role = (token as any)?.role || (token?.user as any)?.role;
    if (role !== "admin") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }
  }

  return NextResponse.next();
});

export const config = {
  // Bỏ qua /api/auth, /_next, các file tĩnh như favicon, v.v.
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|fonts).*)"],
};

