import { ROUTES } from "./routes";
import { loginPathFor } from "./safe-redirect";

/**
 * Which pages need a session, and what `src/proxy.ts` does with a request. Kept apart from the
 * proxy so it can be unit tested.
 *
 * A session is either an account (identity cookie) or a participant without an account
 * (participant cookie, given by the backend after the three acceptances). Instructions stays
 * public because that is where "Continuar sin cuenta" accepts the documents.
 */
export const PROTECTED_ROUTES: readonly string[] = [
  ROUTES.pretest,
  ROUTES.caseIntro,
  ROUTES.posttest,
  ROUTES.transfer,
  ROUTES.causal,
  ROUTES.summary,
  ROUTES.myData,
];

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export interface ProxyRequest {
  pathname: string;
  /** Path plus query, to come back after signing in. */
  pathWithSearch: string;
  hasIdentityCookie: boolean;
  hasParticipantCookie: boolean;
}

export type ProxyDecision =
  | { action: "next" }
  /** Path of this app to redirect to. */
  | { action: "redirect"; to: string };

/**
 * Optimistic check (it only looks at the cookies; the backend checks them): a protected page
 * without any session cookie goes to the login, and comes back afterwards. An account whose
 * identity cookie expired (one hour) lands there too.
 */
export function decideProxy(request: ProxyRequest): ProxyDecision {
  if (isProtectedPath(request.pathname) && !request.hasIdentityCookie && !request.hasParticipantCookie) {
    return { action: "redirect", to: loginPathFor(request.pathWithSearch) };
  }
  return { action: "next" };
}
