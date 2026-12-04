import { ROUTES } from "./routes";

/** Pages a "back to where you were" redirect must not return to (they would loop). */
const NOT_A_DESTINATION: readonly string[] = [ROUTES.login, ROUTES.register];

/**
 * The `?next=` destination after signing in or renewing the session, only when it is a path of
 * this app. Anything else (another origin, `//evil.com`, `/\evil.com`, a scheme) falls back to the
 * welcome view, so the parameter cannot be used as an open redirect.
 */
export function safeRedirectPath(next: string | null | undefined, fallback: string = ROUTES.welcome): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  let url: URL;
  try {
    url = new URL(next, "http://nukyro.local");
  } catch {
    return fallback;
  }
  if (url.origin !== "http://nukyro.local") return fallback;
  if (NOT_A_DESTINATION.includes(url.pathname) || url.pathname.startsWith("/api/")) return fallback;
  return `${url.pathname}${url.search}`;
}

/** `/login?next=<path>` (or plain `/login` for the welcome view). */
export function loginPathFor(next: string): string {
  const destination = safeRedirectPath(next);
  return destination === ROUTES.welcome
    ? ROUTES.login
    : `${ROUTES.login}?next=${encodeURIComponent(destination)}`;
}
