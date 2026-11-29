import { ROUTES } from "./routes";
import { loginPathFor } from "./safe-redirect";

/**
 * Which pages need a session, and what `src/proxy.ts` does with a request. Kept apart from the
 * proxy so it can be unit tested.
 *
 * "Continuar sin cuenta" opens a guest session (Server Action `continueAsGuest`), so every page of
 * the journey asks for a session, whether it belongs to an account or to a guest.
 */
export const PROTECTED_ROUTES: readonly string[] = [
  ROUTES.instructions,
  ROUTES.pretest,
  ROUTES.caseIntro,
  ROUTES.posttest,
  ROUTES.transfer,
  ROUTES.summary,
];

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export interface ProxyRequest {
  pathname: string;
  /** Path plus query, to come back after signing in. */
  pathWithSearch: string;
  method: string;
  hasAccessCookie: boolean;
  hasRefreshCookie: boolean;
}

export type ProxyDecision =
  | { action: "next" }
  /** Path of this app to redirect to. */
  | { action: "redirect"; to: string };

export const REFRESH_ROUTE = "/api/auth/refresh";

/**
 * Optimistic check (it only looks at the cookies; the backend validates the tokens):
 * - No session cookie on a protected page: go to the login, and come back afterwards.
 * - Access cookie expired but a refresh cookie left: renew through `/api/auth/refresh`, because a
 *   render cannot write cookies. Only for GET; a Server Action (POST) renews by itself.
 */
export function decideProxy(request: ProxyRequest): ProxyDecision {
  const { hasAccessCookie, hasRefreshCookie } = request;
  if (!hasAccessCookie && hasRefreshCookie && request.method === "GET") {
    return {
      action: "redirect",
      to: `${REFRESH_ROUTE}?next=${encodeURIComponent(request.pathWithSearch)}`,
    };
  }
  if (isProtectedPath(request.pathname) && !hasAccessCookie && !hasRefreshCookie) {
    return { action: "redirect", to: loginPathFor(request.pathWithSearch) };
  }
  return { action: "next" };
}
