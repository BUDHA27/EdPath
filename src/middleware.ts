/**
 * EdPath route protection.
 *
 * Uses NextAuth's JWT middleware helper. `authorized` returns true for
 * protected routes only when a session token exists; admin routes additionally
 * require role=ADMIN. Unauthenticated users are redirected to /signin with a
 * callback URL.
 */
import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const token = req.nextauth.token;

    if (pathname.startsWith("/admin") && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: { signIn: "/signin" },
  },
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/profile/:path*",
    "/onboarding/:path*",
    "/bookmarks/:path*",
    "/applications/:path*",
    "/admin/:path*",
  ],
};
