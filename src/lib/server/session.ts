import "server-only";

import { cookies } from "next/headers";

import {
  PARTICIPANT_MAX_AGE_SECONDS,
  PENDING_MAX_AGE_SECONDS,
  REFRESH_MAX_AGE_SECONDS,
  identityMaxAge,
  sessionCookieNames,
  sessionCookieOptions,
} from "@/lib/session-cookies";

import type { BackendCredentials, ParticipantCookieChange } from "./backend";

/**
 * Cookies of the BFF. All are httpOnly, so the JavaScript of the browser can never read them:
 * - identity: the identity token of an account, as long as the token lives (at most one hour);
 * - participant: the secret the backend gives to a participant without an account (30 days,
 *   renewed each time the backend renews its own cookie);
 * - refresh: the refresh token of a Cognito account (30 days), used by src/proxy.ts;
 * - pending: the email waiting for a sign-up or reset code (30 minutes).
 *
 * Cookies can only be written in Server Actions and Route Handlers. During a render (Server
 * Components) the writers throw, so the render path only reads them (see ./api.ts).
 */

export {
  IDENTITY_MAX_AGE_SECONDS,
  PARTICIPANT_MAX_AGE_SECONDS,
  PENDING_MAX_AGE_SECONDS,
  REFRESH_MAX_AGE_SECONDS,
  identityMaxAge,
  sessionCookieOptions,
} from "@/lib/session-cookies";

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

export async function setRefreshCookie(refreshToken: string): Promise<void> {
  const store = await cookies();
  store.set(sessionCookieNames().refresh, refreshToken, sessionCookieOptions(REFRESH_MAX_AGE_SECONDS));
}

export async function clearRefreshCookie(): Promise<void> {
  const store = await cookies();
  store.set(sessionCookieNames().refresh, "", sessionCookieOptions(0));
}

/** Keeps the tokens of a sign in: the identity token and, with Cognito, the refresh token. */
export async function setAccountCookies(tokens: { idToken: string; refreshToken?: string }): Promise<void> {
  await setIdentityCookie(tokens.idToken);
  if (tokens.refreshToken) await setRefreshCookie(tokens.refreshToken);
}

export async function setPendingEmail(email: string): Promise<void> {
  const store = await cookies();
  store.set(sessionCookieNames().pending, email, sessionCookieOptions(PENDING_MAX_AGE_SECONDS));
}

export async function readPendingEmail(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(sessionCookieNames().pending)?.value || undefined;
}

export async function clearPendingEmail(): Promise<void> {
  const store = await cookies();
  store.set(sessionCookieNames().pending, "", sessionCookieOptions(0));
}

export async function clearSessionCookies(): Promise<void> {
  await clearIdentityCookie();
  await clearRefreshCookie();
  await clearParticipantCookie();
}
