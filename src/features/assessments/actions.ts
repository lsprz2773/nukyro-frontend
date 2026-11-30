"use server";

import { isAssessmentKind } from "@/lib/assessment";
import { apiRequest } from "@/lib/server/api";
import { isBackendError } from "@/lib/server/backend";
import { ENDPOINTS, type AnswerRequest, type AssessmentKind } from "@/lib/server/contracts";

/**
 * Server Actions shared by the four evaluations. Each answer is saved as soon as it is chosen
 * (`PUT .../answers/{question_key}`, so the evaluation can be resumed) and the whole evaluation is
 * sent once (`POST .../submit`). The backend checks that the session belongs to this browser and
 * that it is the evaluation's turn.
 */

export type AssessmentActionError =
  /** The session or the evaluation is not this participant's, or not its turn. */
  | "not_available"
  /** The backend wants every question answered first. */
  | "incomplete"
  /** The session cookie or token is no longer valid. */
  | "session_expired"
  /** The backend did not answer. */
  | "unavailable";

export interface AssessmentActionResult {
  ok: boolean;
  error?: AssessmentActionError;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KEY = /^[\w.-]{1,100}$/;

function errorOf(error: unknown, submitting: boolean): AssessmentActionResult {
  if (!isBackendError(error) || error.kind !== "http") return { ok: false, error: "unavailable" };
  if (error.status === 401) return { ok: false, error: "session_expired" };
  // 409 on submit: answers missing (the views only send complete evaluations, so it is rare).
  if (error.status === 409 && submitting) return { ok: false, error: "incomplete" };
  if (error.status === 409 || error.status === 404 || error.status === 422) {
    return { ok: false, error: "not_available" };
  }
  return { ok: false, error: "unavailable" };
}

function validTarget(sessionId: unknown, kind: unknown): kind is AssessmentKind {
  return typeof sessionId === "string" && UUID.test(sessionId) && isAssessmentKind(kind);
}

export interface SaveAnswerInput {
  sessionId: string;
  kind: AssessmentKind;
  questionKey: string;
  optionKey: string;
}

export async function saveAnswer(input: SaveAnswerInput): Promise<AssessmentActionResult> {
  const { sessionId, kind, questionKey, optionKey } = input ?? {};
  if (!validTarget(sessionId, kind) || !KEY.test(String(questionKey)) || !KEY.test(String(optionKey))) {
    return { ok: false, error: "not_available" };
  }
  try {
    await apiRequest(ENDPOINTS.answer(sessionId, kind, questionKey), {
      method: "PUT",
      body: { option_key: optionKey } satisfies AnswerRequest,
      canWriteCookies: true,
    });
    return { ok: true };
  } catch (error) {
    return errorOf(error, false);
  }
}

export async function submitAssessment(input: { sessionId: string; kind: AssessmentKind }): Promise<AssessmentActionResult> {
  const { sessionId, kind } = input ?? {};
  if (!validTarget(sessionId, kind)) return { ok: false, error: "not_available" };
  try {
    await apiRequest(ENDPOINTS.submit(sessionId, kind), { method: "POST", canWriteCookies: true });
    return { ok: true };
  } catch (error) {
    return errorOf(error, true);
  }
}
