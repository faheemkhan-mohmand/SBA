/**
 * SBA Portal — Community Project
 * Middleware: guards the school app (/school/*) behind the school session
 * cookie and the admin console (/admin/*) behind the admin session cookie.
 * /setup is intentionally open — it self-guards (only works before the
 * first admin exists).
 */
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_SCHOOL_PATHS = ["/school/login", "/school/forgot-password"];
const PUBLIC_ADMIN_PATHS = ["/admin/login"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/school")) {
    const isPublic = PUBLIC_SCHOOL_PATHS.some((p) => pathname.startsWith(p));
    const hasSession = request.cookies.has("sba_session");

    if (!isPublic && !hasSession) {
      const loginUrl = new URL("/school/login", request.url);
      loginUrl.searchParams.set("redirect", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  if (pathname.startsWith("/admin")) {
    const isPublic = PUBLIC_ADMIN_PATHS.some((p) => pathname.startsWith(p));
    const hasAdmin = request.cookies.has("sba_admin");

    if (!isPublic && !hasAdmin) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  const response = NextResponse.next();
  const isPrivate =
    (pathname.startsWith("/school") && !PUBLIC_SCHOOL_PATHS.some((p) => pathname.startsWith(p))) ||
    (pathname.startsWith("/admin") && !PUBLIC_ADMIN_PATHS.some((p) => pathname.startsWith(p))) ||
    pathname.startsWith("/api/admin") ||
    pathname.startsWith("/api/students") ||
    pathname.startsWith("/api/promotions") ||
    pathname.startsWith("/api/paper-generator") ||
    pathname.startsWith("/api/results");
  if (isPrivate) {
    // Authenticated pages/APIs must never be cached by proxies/CDNs
    response.headers.set("Cache-Control", "private, no-store");
  }
  return response;
}

export const config = {
  matcher: ["/school/:path*", "/admin/:path*", "/api/:path*"],
};
