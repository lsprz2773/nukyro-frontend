import "server-only";

import { redirect } from "next/navigation";

import type { AssessmentData } from "@/lib/assessment";
import { ROUTES } from "@/lib/routes";
import type { SessionResponse } from "./contracts";

import { getAssessment } from "./assessments";
import { isBackendError } from "./backend";
import { currentSession, resumePathOf } from "./journey";

/**
 * The final evaluations go after the outcome and in order: postest, transferencia and comprensión
 * causal, then the summary. The backend refuses one before its turn (409) and has none when the
 * scenario does not include it (404, also the causal one when no question applies to the
 * session's path).
 */
export type FinalKind = "posttest" | "transfer" | "causal";

/** The final evaluations in the order the backend asks for them. */
export const FINAL_KINDS: readonly FinalKind[] = ["posttest", "transfer", "causal"];

const ORDER: Record<FinalKind, { previous: string; next: string }> = {
  posttest: { previous: ROUTES.outcome, next: ROUTES.transfer },
  transfer: { previous: ROUTES.posttest, next: ROUTES.causal },
  causal: { previous: ROUTES.transfer, next: ROUTES.summary },
};

/**
 * The evaluation of the current session for its page, or a redirect to where the participant
 * should be: the pending stage, the previous evaluation when it is not its turn, or the next step
 * when it is already sent or does not exist.
 */
export async function loadFinalEvaluation(kind: FinalKind): Promise<AssessmentData> {
  const session = await currentSession({ canWriteCookies: false });
  if (!session) redirect(ROUTES.instructions);
  if (session.state !== "outcome_reached" && session.state !== "completed") redirect(await resumeDestination(session));
  let data: AssessmentData;
  try {
    data = await getAssessment(session.id, kind);
  } catch (error) {
    if (isBackendError(error) && error.status === 409) redirect(ORDER[kind].previous);
    if (isBackendError(error) && error.status === 404) redirect(ORDER[kind].next);
    throw error;
  }
  if (data.submitted) redirect(ORDER[kind].next);
  return { ...data, scenarioTitle: session.scenario.title, scenarioKey: session.scenario.key };
}

/** Whether a final evaluation of the session was sent. */
export interface FinalEvaluationStatus {
  kind: FinalKind;
  submitted: boolean;
}

/**
 * The final evaluations of a session in order, each sent or not. One the scenario does not
 * include (404) is left out; one that is not its turn yet (409) is not sent.
 */
export async function finalEvaluationStatuses(sessionId: string): Promise<FinalEvaluationStatus[]> {
  const statuses: FinalEvaluationStatus[] = [];
  for (const kind of FINAL_KINDS) {
    try {
      statuses.push({ kind, submitted: (await getAssessment(sessionId, kind)).submitted });
    } catch (error) {
      if (isBackendError(error) && error.status === 409) statuses.push({ kind, submitted: false });
      else if (!isBackendError(error) || error.status !== 404) throw error;
    }
  }
  return statuses;
}

/**
 * The first final evaluation of the session not sent yet, in the backend's order, or the summary
 * when all of them are sent (or the scenario has none).
 */
export async function pendingFinalEvaluationPath(sessionId: string): Promise<string> {
  for (const kind of FINAL_KINDS) {
    try {
      if (!(await getAssessment(sessionId, kind)).submitted) return ROUTES[kind];
    } catch (error) {
      // Not its turn yet: an earlier one is pending, so this one is the first not sent.
      if (isBackendError(error) && error.status === 409) return ROUTES[kind];
      if (!isBackendError(error) || error.status !== 404) throw error;
    }
  }
  return ROUTES.summary;
}

/**
 * Where "Reanudar" and the redirects of the journey pages go. As `resumePathOf`, except that a
 * session at its outcome goes straight to the final evaluation still pending (or the summary).
 */
export async function resumeDestination(session: Pick<SessionResponse, "id" | "state" | "current_node">): Promise<string> {
  return session.state === "outcome_reached" ? pendingFinalEvaluationPath(session.id) : resumePathOf(session);
}
