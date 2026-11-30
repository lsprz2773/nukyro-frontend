import "server-only";

import { redirect } from "next/navigation";

import type { AssessmentData } from "@/lib/assessment";
import { ROUTES } from "@/lib/routes";

import { getAssessment } from "./assessments";
import { isBackendError } from "./backend";
import { currentSession, resumePathOf } from "./journey";

/**
 * The final evaluations go after the outcome and in order: postest, transferencia and comprensión
 * causal, then the summary. The backend refuses one before its turn (409) and has none when the
 * scenario does not include it (404, also the causal one when no question applies to the
 * session's path).
 */
type FinalKind = "posttest" | "transfer" | "causal";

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
  if (session.state !== "outcome_reached" && session.state !== "completed") redirect(resumePathOf(session));
  let data: AssessmentData;
  try {
    data = await getAssessment(session.id, kind);
  } catch (error) {
    if (isBackendError(error) && error.status === 409) redirect(ORDER[kind].previous);
    if (isBackendError(error) && error.status === 404) redirect(ORDER[kind].next);
    throw error;
  }
  if (data.submitted) redirect(ORDER[kind].next);
  return data;
}
