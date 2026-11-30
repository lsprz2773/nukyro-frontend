import "server-only";

import { apiRequest } from "./api";
import { ENDPOINTS, type SessionDetailResponse, type SummaryResponse } from "./contracts";

/**
 * The case of a session for the views rendered on the server (they cannot write cookies). Both
 * throw the `BackendError` of the backend.
 */

/** `GET /sessions/{id}`: the current node, its options and reasons, and the events so far. */
export async function getSessionDetail(sessionId: string): Promise<SessionDetailResponse> {
  return apiRequest<SessionDetailResponse>(ENDPOINTS.session(sessionId), { canWriteCookies: false });
}

/**
 * `GET /sessions/{id}/summary`: decisions with their feedback, consequences and results. The
 * backend answers 409 until the final evaluations are sent (it would reveal answers).
 */
export async function getSummary(sessionId: string): Promise<SummaryResponse> {
  return apiRequest<SummaryResponse>(ENDPOINTS.summary(sessionId), { canWriteCookies: false });
}
