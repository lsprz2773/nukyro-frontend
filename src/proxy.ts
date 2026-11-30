import { NextResponse, type NextRequest } from "next/server";

import { decideProxy } from "@/lib/access-policy";
import { cognitoRefresh } from "@/lib/server/cognito";
import { identityMaxAge, sessionCookieNames, sessionCookieOptions } from "@/lib/session-cookies";

/**
 * Proxy (the former `middleware` in Next 16). Optimistic session check before the pages render:
 * it only reads the cookies and never calls the backend. Server Actions, Route Handlers and the
 * views check the session again close to the data. The rules are in src/lib/access-policy.ts.
 *
 * With Cognito it also renews the account: the identity cookie lives at most one hour (D-35), so
 * when it is gone and the refresh cookie is there, the proxy asks Cognito for a new identity token
 * and hands it to the page (request cookie) and to the browser (response cookie). If Cognito
 * refuses the refresh token, the refresh cookie is removed and the account has to sign in again.
 */
export async function proxy(request: NextRequest) {
  const names = sessionCookieNames();
  const { pathname, search } = request.nextUrl;
  let identity = request.cookies.get(names.identity)?.value;
  const refresh = request.cookies.get(names.refresh)?.value;
  let renewed: string | undefined;
  let refused = false;

  if (!identity && refresh && process.env.IDENTITY_PROVIDER === "cognito") {
    try {
      renewed = (await cognitoRefresh(refresh)).idToken;
      identity = renewed;
      request.cookies.set(names.identity, renewed);
    } catch (error) {
      // Only a refused token is dropped; with Cognito down the next request tries again.
      refused = error instanceof Error && "code" in error && error.code === "invalid_credentials";
    }
  }

  const decision = decideProxy({
    pathname,
    pathWithSearch: `${pathname}${search}`,
    hasIdentityCookie: Boolean(identity),
    hasParticipantCookie: Boolean(request.cookies.get(names.participant)?.value),
  });
  const response =
    decision.action === "redirect"
      ? NextResponse.redirect(new URL(decision.to, request.url))
      : NextResponse.next({ request: { headers: request.headers } });
  if (renewed) response.cookies.set(names.identity, renewed, sessionCookieOptions(identityMaxAge(renewed)));
  if (refused) response.cookies.set(names.refresh, "", sessionCookieOptions(0));
  return response;
}

export const config = {
  // Every page except the Route Handlers, the Next assets and the files of `public/`.
  matcher: ["/((?!api/|_next/static|_next/image|favicon.ico|images/|.*\\.[a-zA-Z0-9]+$).*)"],
};
