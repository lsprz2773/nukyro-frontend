/**
 * Names of the BFF cookies. Kept apart from `src/lib/server/session.ts` (which is `server-only`)
 * because `src/proxy.ts` also needs them. It holds no secret.
 */
export const DEFAULT_SESSION_COOKIE_NAME = "nukyro_session";

export interface SessionCookieNames {
  /** Identity token of an account (`id_token` of the identity provider). */
  identity: string;
  /** Secret of the participant without an account (the backend's `__Host-nukyro_participant`). */
  participant: string;
}

export function sessionCookieNames(
  name: string = process.env.SESSION_COOKIE_NAME || DEFAULT_SESSION_COOKIE_NAME,
): SessionCookieNames {
  return { identity: name, participant: `${name}_participant` };
}
