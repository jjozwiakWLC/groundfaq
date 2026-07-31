import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Permanent redirect: retired Polish marketing/app routes → English.
  if (pathname === "/pl" || pathname.startsWith("/pl/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.replace(/^\/pl(?=\/|$)/, "/en") || "/en";
    return NextResponse.redirect(url, 308);
  }

  return intlMiddleware(request);
}

export const config = {
  // Match all pathnames except for API routes, Next.js internals, and
  // paths containing a dot (static files, e.g. favicon.ico).
  matcher: "/((?!api|admin|_next|_vercel|.*\\..*).*)",
};
