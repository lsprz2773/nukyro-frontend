import "server-only";

import { assessmentDataOf, type AssessmentData } from "@/lib/assessment";

import { apiRequest } from "./api";
import { ENDPOINTS, type AssessmentKind, type AssessmentResponse } from "./contracts";

/**
 * An evaluation of a session, for a view rendered on the server (it cannot write cookies). It
 * throws the `BackendError` of the backend: 409 when it is not the evaluation's turn yet.
 */
export async function getAssessment(sessionId: string, kind: AssessmentKind): Promise<AssessmentData> {
  const response = await apiRequest<AssessmentResponse>(ENDPOINTS.assessment(sessionId, kind), {
    canWriteCookies: false,
  });
  return assessmentDataOf(sessionId, kind, response);
}
