import "server-only";

import { cookies } from "next/headers";

import { apiRequest } from "./api";
import { ENDPOINTS, type SubmittedResponse, type SurveyRequest, type SurveyResponse } from "./contracts";
import { PARTICIPANT_MAX_AGE_SECONDS, sessionCookieOptions } from "./session";

/**
 * Usefulness survey of a session. The backend offers it once the session is completed and until it
 * is answered (`available`), and stores it without the participant or session id. Skipping it is
 * not sending it: the backend records nothing, so the BFF remembers it in a cookie of its own to
 * stop offering it in this browser.
 */

/** httpOnly cookie with the id of the session whose survey was skipped. */
export const SURVEY_SKIPPED_COOKIE = "nukyro_survey_skipped";

/** `GET /sessions/{id}/survey`, for the summary rendered on the server (it cannot write cookies). */
export async function getSurvey(sessionId: string): Promise<SurveyResponse> {
  return apiRequest<SurveyResponse>(ENDPOINTS.survey(sessionId), { canWriteCookies: false });
}

/**
 * `POST /sessions/{id}/survey` from a Server Action. It throws the `BackendError` of the backend:
 * 422 for invalid answers and 409 when the session is not completed or the survey was answered.
 */
export async function submitSurvey(sessionId: string, body: SurveyRequest): Promise<SubmittedResponse> {
  return apiRequest<SubmittedResponse>(ENDPOINTS.survey(sessionId), {
    method: "POST",
    body,
    canWriteCookies: true,
  });
}

/** Was the survey of this session skipped in this browser? */
export async function isSurveySkipped(sessionId: string): Promise<boolean> {
  const store = await cookies();
  return store.get(SURVEY_SKIPPED_COOKIE)?.value === sessionId;
}

/** Remembers that the survey of this session was skipped (Server Actions only). */
export async function rememberSurveySkipped(sessionId: string): Promise<void> {
  const store = await cookies();
  store.set(SURVEY_SKIPPED_COOKIE, sessionId, sessionCookieOptions(PARTICIPANT_MAX_AGE_SECONDS));
}
