import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { resolveAuthRedirect, SESSION_COOKIE_NAME } from "../_lib/auth/session";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const legacyRefreshToken = request.cookies.get("refresh_token")?.value;

  const target = resolveAuthRedirect(pathname, sessionToken, legacyRefreshToken);
  if (target) {
    return NextResponse.redirect(new URL(target, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|auth|_next/static|_next/image|favicon.ico|uploads|fonts|icons|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico|ttf|woff2?)$).*)",
  ],
};
