import "server-only";

import { connection } from "next/server";

import type { JourneyStatus, SessionSummary } from "@/lib/session-summary";

import { apiRequest } from "./api";
import { isUnauthorized } from "./backend";
import { ENDPOINTS, type AccountResponse, type SessionsResponse } from "./contracts";
import { readCredentials } from "./session";

/**
 * Data Access Layer of the session: reads the cookies, asks the backend who is in this browser and
 * returns a narrow `SessionSummary` without tokens or secrets.
 */

/** Where the journey is, from the newest session of the participant. */
export function journeyOf({ sessions }: SessionsResponse): JourneyStatus {
  const newest = sessions[0];
  if (!newest) return "not-started";
  return newest.state === "completed" ? "finished" : "in-progress";
}

/**
 * Sessions of the participant, or `null` when it has none yet (an account that has not accepted
 * the three documents answers 401, and that must not end the account's session).
 */
async function sessionsOf(canWriteCookies: boolean, isAccount: boolean): Promise<SessionsResponse | null> {
  try {
    return await apiRequest<SessionsResponse>(ENDPOINTS.sessions, {
      canWriteCookies: canWriteCookies && !isAccount,
    });
  } catch (error) {
    if (isAccount && isUnauthorized(error)) return null;
    throw error;
  }
}

/**
 * Session of the current request. `canWriteCookies` is `true` in Route Handlers and Server
 * Actions; then a credential the backend refuses is removed.
 */
export async function getSessionSummary({ canWriteCookies }: { canWriteCookies: boolean }): Promise<SessionSummary> {
  const { token, participant } = await readCredentials();
  if (!token && !participant) return { status: "anonymous" };
  try {
    if (token) {
      const account = await apiRequest<AccountResponse>(ENDPOINTS.account, { canWriteCookies });
      const sessions = await sessionsOf(canWriteCookies, true);
      return {
        status: "user",
        email: account.email,
        nickname: account.nickname,
        hasParticipant: sessions !== null,
        journey: sessions ? journeyOf(sessions) : "not-started",
      };
    }
    const sessions = await sessionsOf(canWriteCookies, false);
    return { status: "participant", journey: journeyOf(sessions ?? { sessions: [] }) };
  } catch (error) {
    if (isUnauthorized(error)) return { status: "anonymous" };
    return { status: "error" };
  }
}

/**
 * Session for a Server Component. It reads `cookies()`, so it must render inside `<Suspense>`.
 * A render cannot write cookies: a refused credential reads as "anonymous" and is removed by the
 * next Server Action or Route Handler.
 */
export async function getViewSession(): Promise<SessionSummary> {
  // Request time only: the session can never be prerendered.
  await connection();
  return getSessionSummary({ canWriteCookies: false });
}
