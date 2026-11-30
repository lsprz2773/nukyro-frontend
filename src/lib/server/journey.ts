import "server-only";

import { ROUTES } from "@/lib/routes";

import { apiRequest } from "./api";
import { isDocumentsRequired, isUnauthorized } from "./backend";
import { ENDPOINTS, type SessionResponse, type SessionsResponse } from "./contracts";

/**
 * The participant's current session. The backend keeps every session and has no "current" one:
 * the BFF works with the newest (`GET /sessions` lists them oldest first). Starting a new session
 * (`POST /sessions`) makes it the newest, so the previous one is kept but no longer resumed here.
 */

/** Newest session of a list from `GET /sessions`, or `null` when there is none. */
export function newestSession({ sessions }: SessionsResponse): SessionResponse | null {
  return sessions.at(-1) ?? null;
}

/**
 * Sessions of whoever is in this browser, or `null` when there is no participant yet: no cookie
 * (401) or an account that has not accepted the three documents (409 `documents_required`).
 */
export async function listSessions({ canWriteCookies }: { canWriteCookies: boolean }): Promise<SessionsResponse | null> {
  try {
    return await apiRequest<SessionsResponse>(ENDPOINTS.sessions, { canWriteCookies });
  } catch (error) {
    if (isUnauthorized(error) || isDocumentsRequired(error)) return null;
    throw error;
  }
}

/** The newest session, or `null`. */
export async function currentSession(options: { canWriteCookies: boolean }): Promise<SessionResponse | null> {
  const sessions = await listSessions(options);
  return sessions ? newestSession(sessions) : null;
}

/**
 * Where "Reanudar" goes: the stage of the session's last confirmed milestone.
 * - `started`: the pretest is still pending.
 * - `in_scenario`: the case, from its introduction while the current node is still `intro`.
 * - `outcome_reached`: the outcome, from where the final evaluations follow. "Reanudar" and the
 *   redirects use `resumeDestination` (./final-evaluations.ts), which goes straight to the final
 *   evaluation still pending.
 * - `completed`: the summary.
 */
export function resumePathOf(session: Pick<SessionResponse, "state" | "current_node">): string {
  switch (session.state) {
    case "started":
      return ROUTES.pretest;
    case "in_scenario":
      return session.current_node.type === "intro" ? ROUTES.caseIntro : ROUTES.simulator;
    case "outcome_reached":
      return ROUTES.outcome;
    case "completed":
      return ROUTES.summary;
    default:
      return ROUTES.welcome;
  }
}
