import "server-only";

import { cookies } from "next/headers";

import { sessionCookieNames } from "@/lib/session-cookies";

import type { AuthTokens } from "./contracts";

/**
 * Session cookies of the BFF. The access token and the refresh token live in two httpOnly
 * cookies, so the JavaScript of the browser can never read them.
 *
 * Cookies can only be written in Server Actions and Route Handlers. During a render
 * (Server Components) `setSessionCookies` and `clearSessionCookies` throw, so the render path only
 * reads them (see `authorizedRequest` in ./backend.ts).
 */

export interface SessionTokens {
  accessToken?: string;
  refreshToken?: string;
}

/** Options of both cookies. `maxAge` (seconds) makes each cookie expire with its token. */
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

export async function setSessionCookies(tokens: AuthTokens): Promise<void> {
  const store = await cookies();
  const names = sessionCookieNames();
  store.set(names.access, tokens.accessToken, sessionCookieOptions(tokens.expiresIn));
  store.set(names.refresh, tokens.refreshToken, sessionCookieOptions(tokens.refreshExpiresIn));
}

export async function readSessionTokens(): Promise<SessionTokens> {
  const store = await cookies();
  const names = sessionCookieNames();
  return {
    accessToken: store.get(names.access)?.value || undefined,
    refreshToken: store.get(names.refresh)?.value || undefined,
  };
}

export async function hasSessionCookies(): Promise<boolean> {
  const { accessToken, refreshToken } = await readSessionTokens();
  return Boolean(accessToken || refreshToken);
}

export async function clearSessionCookies(): Promise<void> {
  const store = await cookies();
  const names = sessionCookieNames();
  // Same attributes as when they were set, so the browser replaces them; `maxAge: 0` removes them.
  store.set(names.access, "", sessionCookieOptions(0));
  store.set(names.refresh, "", sessionCookieOptions(0));
}
