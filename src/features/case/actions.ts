"use server";

import { redirect } from "next/navigation";

import { ROUTES } from "@/lib/routes";
import { apiRequest } from "@/lib/server/api";
import { isBackendError } from "@/lib/server/backend";
import {
  ENDPOINTS,
  type AdvanceRequest,
  type DecisionRequest,
  type DecisionResponse,
  type SessionDetailResponse,
} from "@/lib/server/contracts";

/**
 * Server Actions of the case. The server decides every consequence: the views only say what the
 * participant did (`advance` from a node, or a decision) and show what comes back.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KEY = /^[\w.-]{1,100}$/;

export interface CaseActionResult {
  formError?: string;
}

const MESSAGES = {
  pretestPending: "Primero envía la evaluación inicial.",
  invalidDecision: "Revisa tu elección: elige una opción y, si se pide, al menos una razón.",
  unavailable: "No pudimos conectar con el servidor. Inténtalo de nuevo en unos minutos.",
} as const;

/**
 * "Comenzar caso": leaves the `intro` node (`POST /sessions/{id}/advance`) and goes to the
 * simulator. If the session already left it (another tab, a double click) the simulator shows
 * where it is now.
 */
export async function startCase(input: { sessionId: string; nodeKey: string }): Promise<CaseActionResult> {
  const { sessionId, nodeKey } = input ?? {};
  if (typeof sessionId !== "string" || !UUID.test(sessionId) || !KEY.test(String(nodeKey))) {
    return { formError: MESSAGES.unavailable };
  }
  try {
    await apiRequest<SessionDetailResponse>(ENDPOINTS.advance(sessionId), {
      method: "POST",
      body: { from_node_key: nodeKey } satisfies AdvanceRequest,
      canWriteCookies: true,
    });
  } catch (error) {
    // 409: the node is no longer the current one, or the pretest is still pending.
    if (!isBackendError(error) || error.status !== 409) return { formError: MESSAGES.unavailable };
    const session = await apiRequest<SessionDetailResponse>(ENDPOINTS.session(sessionId), {
      canWriteCookies: true,
    }).catch(() => null);
    if (!session) return { formError: MESSAGES.unavailable };
    if (session.state === "started") return { formError: MESSAGES.pretestPending };
  }
  redirect(ROUTES.simulator);
}

/** Where the case goes after the backend moved the session: the outcome, or the next node. */
function pathAfter(session: SessionDetailResponse): string {
  return session.current_node.type === "outcome" ? ROUTES.outcome : ROUTES.simulator;
}

/**
 * "Continuar" of an `info` or `event` node: leaves it (`POST /sessions/{id}/advance`) and shows
 * the node the backend moved to.
 */
export async function continueCase(input: { sessionId: string; nodeKey: string }): Promise<CaseActionResult> {
  const { sessionId, nodeKey } = input ?? {};
  if (typeof sessionId !== "string" || !UUID.test(sessionId) || !KEY.test(String(nodeKey))) {
    return { formError: MESSAGES.unavailable };
  }
  let next: string;
  try {
    const session = await apiRequest<SessionDetailResponse>(ENDPOINTS.advance(sessionId), {
      method: "POST",
      body: { from_node_key: nodeKey } satisfies AdvanceRequest,
      canWriteCookies: true,
    });
    next = pathAfter(session);
  } catch (error) {
    // 409: the session already moved on (another tab); the simulator shows where it is now.
    if (isBackendError(error) && error.status === 409) next = ROUTES.simulator;
    else return { formError: MESSAGES.unavailable };
  }
  redirect(next);
}

export interface ConfirmDecisionInput {
  sessionId: string;
  nodeKey: string;
  optionKey: string;
  /** Reasons chosen as justification (`reason_keys`); empty when the decision asks for none. */
  reasonKeys: string[];
}

/**
 * "Confirmar y continuar": records the decision (`POST /sessions/{id}/decisions`). It cannot be
 * changed afterwards; sending it again returns the confirmed one. The backend decides what happens
 * next and the view shows it.
 */
export async function confirmDecision(input: ConfirmDecisionInput): Promise<CaseActionResult> {
  const { sessionId, nodeKey, optionKey, reasonKeys } = input ?? {};
  const keysOk = Array.isArray(reasonKeys) && reasonKeys.length <= 50 && reasonKeys.every((key) => KEY.test(String(key)));
  if (typeof sessionId !== "string" || !UUID.test(sessionId) || !KEY.test(String(nodeKey)) || !KEY.test(String(optionKey)) || !keysOk) {
    return { formError: MESSAGES.unavailable };
  }
  let next: string;
  try {
    const result = await apiRequest<DecisionResponse>(ENDPOINTS.decisions(sessionId), {
      method: "POST",
      body: { node_key: nodeKey, option_key: optionKey, reason_keys: reasonKeys } satisfies DecisionRequest,
      canWriteCookies: true,
    });
    next = pathAfter(result.session);
  } catch (error) {
    if (isBackendError(error) && error.status === 422) return { formError: MESSAGES.invalidDecision };
    if (isBackendError(error) && error.status === 409) next = ROUTES.simulator;
    else return { formError: MESSAGES.unavailable };
  }
  redirect(next);
}
