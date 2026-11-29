/**
 * Names of the session cookies. Kept apart from `src/lib/server/session.ts` (which is
 * `server-only`) because `src/proxy.ts` also needs them. It holds no secret.
 */
export const DEFAULT_SESSION_COOKIE_NAME = "nukyro_session";

export interface SessionCookieNames {
  /** Access token cookie. */
  access: string;
  /** Refresh token cookie. */
  refresh: string;
}

export function sessionCookieNames(
  name: string = process.env.SESSION_COOKIE_NAME || DEFAULT_SESSION_COOKIE_NAME,
): SessionCookieNames {
  return { access: name, refresh: `${name}_refresh` };
}
