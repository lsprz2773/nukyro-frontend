/**
 * Names and options of the BFF cookies. Kept apart from `src/lib/server/session.ts` (which is `server-only`)
 * because `src/proxy.ts` also needs them. It holds no secret.
 */
export const DEFAULT_SESSION_COOKIE_NAME = "nukyro_session";

export interface SessionCookieNames {
  /** Identity token of an account (`id_token` of the identity provider). */
  identity: string;
  /** Secret of the participant without an account (the backend's `__Host-nukyro_participant`). */
  participant: string;
  /** Refresh token of the account (Cognito): renews the identity token in `src/proxy.ts`. */
  refresh: string;
  /** Email waiting for its sign-up or reset code, so it never goes in the URL. */
  pending: string;
}

export function sessionCookieNames(
  name: string = process.env.SESSION_COOKIE_NAME || DEFAULT_SESSION_COOKIE_NAME,
): SessionCookieNames {
  return {
    identity: name,
    participant: `${name}_participant`,
    refresh: `${name}_refresh`,
    pending: `${name}_pending`,
  };
}

/** Same 30 days as the backend's `__Host-nukyro_participant`. */
export const PARTICIPANT_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
/** The backend refuses a token issued an hour ago or more (D-35). */
export const IDENTITY_MAX_AGE_SECONDS = 60 * 60;
/** The cookie goes a little before the token, so a call never carries a token about to expire. */
const IDENTITY_MARGIN_SECONDS = 60;
/** Refresh token of Cognito: 30 days in the pool. */
export const REFRESH_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
/** Email waiting for a sign-up or reset code: Cognito codes live 24 h, the form much less. */
export const PENDING_MAX_AGE_SECONDS = 30 * 60;

/** Options of both cookies. `maxAge` (seconds) makes each cookie expire with what it holds. */
export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    // Browsers drop Secure cookies on plain http, so it is only required in production.
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

/** Claims of a JWT, without checking its signature (the backend checks it). */
function claimsOf(token: string): { exp?: number; iat?: number } {
  try {
    const payload = token.split(".")[1] ?? "";
    return JSON.parse(base64UrlDecode(payload));
  } catch {
    return {};
  }
}

/** Seconds the identity cookie may live: until `exp`, and never past one hour after `iat`. */
export function identityMaxAge(token: string, now: number = Date.now()): number {
  const { exp, iat } = claimsOf(token);
  const nowSeconds = Math.floor(now / 1000);
  const limits = [IDENTITY_MAX_AGE_SECONDS];
  if (typeof exp === "number") limits.push(exp - nowSeconds);
  if (typeof iat === "number") limits.push(iat + IDENTITY_MAX_AGE_SECONDS - nowSeconds);
  return Math.max(0, Math.min(...limits) - IDENTITY_MARGIN_SECONDS);
}


/** Works in the proxy and in Node (no `Buffer` needed). */
function base64UrlDecode(value: string): string {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
