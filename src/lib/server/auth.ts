import "server-only";

import { redirect } from "next/navigation";
import { connection } from "next/server";

import { REFRESH_ROUTE } from "@/lib/access-policy";
import { safeRedirectPath } from "@/lib/safe-redirect";
import type { SessionSummary } from "@/lib/session-summary";

import {
  SESSION_ERRORS,
  authorizedRequest,
  isBackendError,
  isUnauthorized,
} from "./backend";
import { ENDPOINTS, type SessionResponse } from "./contracts";
import { hasSessionCookies } from "./session";

/**
 * Data Access Layer of the session: reads the cookies, asks the backend for "mi sesión" and
 * returns a narrow `SessionSummary` without tokens.
 */

function summaryOf({ account, journey }: SessionResponse): SessionSummary {
  return account.kind === "user"
    ? { status: "user", email: account.email, journey: journey.status }
    : { status: "guest", journey: journey.status };
}

/**
 * Session of the current request. `canRenew` is `true` in Route Handlers and Server Actions; in a
 * render it is `false` and a needed renewal throws `refresh_required`.
 */
export async function getSessionSummary({ canRenew }: { canRenew: boolean }): Promise<SessionSummary> {
  if (!(await hasSessionCookies())) return { status: "anonymous" };
  try {
    return summaryOf(await authorizedRequest<SessionResponse>(ENDPOINTS.me, {}, { canRenew }));
  } catch (error) {
    if (isBackendError(error) && error.code === SESSION_ERRORS.refreshRequired) throw error;
    if (isUnauthorized(error)) return { status: "anonymous" };
    return { status: "error" };
  }
}

/**
 * Session for a Server Component. It reads `cookies()`, so it must render inside `<Suspense>`.
 * When the tokens must be renewed it sends the browser through `/api/auth/refresh` and back to
 * `returnTo`, because a render cannot write cookies.
 */
export async function getViewSession(returnTo: string): Promise<SessionSummary> {
  // Request time only: the session (and the expiry checks of the tokens) can never be prerendered.
  await connection();
  try {
    return await getSessionSummary({ canRenew: false });
  } catch (error) {
    if (isBackendError(error) && error.code === SESSION_ERRORS.refreshRequired) {
      redirect(`${REFRESH_ROUTE}?next=${encodeURIComponent(safeRedirectPath(returnTo))}`);
    }
    throw error;
  }
}
