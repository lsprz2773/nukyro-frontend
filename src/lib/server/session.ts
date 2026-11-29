import "server-only";

import { cookies } from "next/headers";

import { sessionCookieNames } from "@/lib/session-cookies";

import type { BackendCredentials, ParticipantCookieChange } from "./backend";

/**
 * Cookies of the BFF. Both are httpOnly, so the JavaScript of the browser can never read them:
 * - identity: the identity token of an account, as long as the token lives (at most one hour);
 * - participant: the secret the backend gives to a participant without an account (30 days,
 *   renewed each time the backend renews its own cookie).
 *
 * Cookies can only be written in Server Actions and Route Handlers. During a render (Server
 * Components) the writers throw, so the render path only reads them (see ./api.ts).
 */

/** Same 30 days as the backend's `__Host-nukyro_participant`. */
export const PARTICIPANT_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
/** The backend refuses a token issued an hour ago or more (D-35). */
export const IDENTITY_MAX_AGE_SECONDS = 60 * 60;
/** The cookie goes a little before the token, so a call never carries a token about to expire. */
const IDENTITY_MARGIN_SECONDS = 60;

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
    return JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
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

export async function readCredentials(): Promise<BackendCredentials> {
  const store = await cookies();
  const names = sessionCookieNames();
  return {
    token: store.get(names.identity)?.value || undefined,
    participant: store.get(names.participant)?.value || undefined,
  };
}

export async function hasSessionCookies(): Promise<boolean> {
  const { token, participant } = await readCredentials();
  return Boolean(token || participant);
}

export async function setIdentityCookie(token: string): Promise<void> {
  const store = await cookies();
  store.set(sessionCookieNames().identity, token, sessionCookieOptions(identityMaxAge(token)));
}

export async function clearIdentityCookie(): Promise<void> {
  const store = await cookies();
  // Same attributes as when it was set, so the browser replaces it; `maxAge: 0` removes it.
  store.set(sessionCookieNames().identity, "", sessionCookieOptions(0));
}

export async function setParticipantCookie(secret: string): Promise<void> {
  const store = await cookies();
  store.set(sessionCookieNames().participant, secret, sessionCookieOptions(PARTICIPANT_MAX_AGE_SECONDS));
}

export async function clearParticipantCookie(): Promise<void> {
  const store = await cookies();
  store.set(sessionCookieNames().participant, "", sessionCookieOptions(0));
}

/** Mirrors what the backend did with its participant cookie. */
export async function applyParticipantCookie(change: ParticipantCookieChange): Promise<void> {
  if (change === undefined) return;
  if (change === null) await clearParticipantCookie();
  else await setParticipantCookie(change);
}

export async function clearSessionCookies(): Promise<void> {
  await clearIdentityCookie();
  await clearParticipantCookie();
}
