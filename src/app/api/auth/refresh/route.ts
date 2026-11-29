import { NextResponse, type NextRequest } from "next/server";

import { loginPathFor, safeRedirectPath } from "@/lib/safe-redirect";
import { backendRequest, isUnauthorized, renewSession } from "@/lib/server/backend";
import { ENDPOINTS } from "@/lib/server/contracts";
import { forbidden, hasForeignOrigin } from "@/lib/server/request-origin";
import { clearSessionCookies, readSessionTokens } from "@/lib/server/session";

/**
 * `GET /api/auth/refresh?next=<path>`: renews the session and goes back to `next`.
 *
 * A render cannot write cookies, so `src/proxy.ts` (access cookie expired) and the views
 * (backend answered 401) send the browser here. The new tokens are checked once with
 * `/auth/me`; if the renewal or that check fails, the cookies are removed and the browser goes to
 * the login, so it can never loop.
 *
 * It is reached by top-level navigation (a redirect), which sends no `Origin`; a request that does
 * send one from another site is refused. It only renews the caller's own tokens and redirects to
 * a path of this app.
 */
export async function GET(request: NextRequest) {
  if (hasForeignOrigin(request)) return forbidden();
  const next = safeRedirectPath(request.nextUrl.searchParams.get("next"));
  const redirectTo = (path: string) => NextResponse.redirect(new URL(path, request.url));

  const { refreshToken } = await readSessionTokens();
  if (!refreshToken) {
    await clearSessionCookies();
    return redirectTo(loginPathFor(next));
  }
  try {
    const tokens = await renewSession(refreshToken);
    await backendRequest(ENDPOINTS.me, { token: tokens.accessToken });
    return redirectTo(next);
  } catch (error) {
    // A refused renewal already removed the cookies; a refused check removes them here. When the
    // backend is down the session is kept and the login says so if it still fails.
    if (isUnauthorized(error)) await clearSessionCookies();
    return redirectTo(loginPathFor(next));
  }
}
