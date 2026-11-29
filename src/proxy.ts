import { NextResponse, type NextRequest } from "next/server";

import { decideProxy } from "@/lib/access-policy";
import { sessionCookieNames } from "@/lib/session-cookies";

/**
 * Proxy (the former `middleware` in Next 16). Optimistic session check before the pages render:
 * it only reads the cookies, never calls the backend. Server Actions, Route Handlers and the views
 * check the session again close to the data. The rules are in src/lib/access-policy.ts.
 */
export function proxy(request: NextRequest) {
  const names = sessionCookieNames();
  const { pathname, search } = request.nextUrl;
  const decision = decideProxy({
    pathname,
    pathWithSearch: `${pathname}${search}`,
    method: request.method,
    hasAccessCookie: Boolean(request.cookies.get(names.access)?.value),
    hasRefreshCookie: Boolean(request.cookies.get(names.refresh)?.value),
  });
  if (decision.action === "redirect") {
    return NextResponse.redirect(new URL(decision.to, request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Every page except the Route Handlers, the Next assets and the files of `public/`.
  matcher: ["/((?!api/|_next/static|_next/image|favicon.ico|images/|.*\\.[a-zA-Z0-9]+$).*)"],
};
