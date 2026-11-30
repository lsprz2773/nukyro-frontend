"use server";

import { isBackendError } from "@/lib/server/backend";
import { currentSession } from "@/lib/server/journey";
import { rememberSurveySkipped, submitSurvey } from "@/lib/server/survey";

import { surveyRequestOf, type SurveyAnswers } from "./survey";

/**
 * Server Actions of the usefulness survey of the summary. It is offered once the session is
 * completed; answering it sends it to the backend (once), and skipping it only stops offering it
 * in this browser (the backend records nothing).
 */

export type SurveyActionError =
  /** `usefulness` is missing or an answer is not an integer from 1 to 5. */
  | "invalid"
  /** The session is not the current one, is not completed or its survey was already answered. */
  | "not_available"
  /** The session cookie or token is no longer valid. */
  | "session_expired"
  /** The backend did not answer. */
  | "unavailable";

export interface SurveyActionResult {
  ok: boolean;
  error?: SurveyActionError;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function errorOf(error: unknown): SurveyActionResult {
  if (!isBackendError(error) || error.kind !== "http") return { ok: false, error: "unavailable" };
  if (error.status === 401) return { ok: false, error: "session_expired" };
  if (error.status === 422) return { ok: false, error: "invalid" };
  if (error.status === 409 || error.status === 404 || error.status === 403) {
    return { ok: false, error: "not_available" };
  }
  return { ok: false, error: "unavailable" };
}

/** "Enviar": sends the answers of the survey of the current session (`POST /sessions/{id}/survey`). */
export async function answerSurvey(input: { sessionId: string; answers: SurveyAnswers }): Promise<SurveyActionResult> {
  const { sessionId, answers } = input ?? {};
  if (typeof sessionId !== "string" || !UUID.test(sessionId)) return { ok: false, error: "not_available" };
  const body = surveyRequestOf(answers);
  if (!body) return { ok: false, error: "invalid" };
  try {
    const session = await currentSession({ canWriteCookies: true });
    if (!session) return { ok: false, error: "session_expired" };
    // Only the survey of the session on screen, and only while it is the current one.
    if (session.id !== sessionId) return { ok: false, error: "not_available" };
    await submitSurvey(sessionId, body);
    return { ok: true };
  } catch (error) {
    return errorOf(error);
  }
}

/** "Omitir": the survey of this session is no longer offered in this browser. */
export async function skipSurvey(input: { sessionId: string }): Promise<SurveyActionResult> {
  const { sessionId } = input ?? {};
  if (typeof sessionId !== "string" || !UUID.test(sessionId)) return { ok: false, error: "not_available" };
  await rememberSurveySkipped(sessionId);
  return { ok: true };
}
