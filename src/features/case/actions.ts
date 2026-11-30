"use server";

import { redirect } from "next/navigation";

import { ROUTES } from "@/lib/routes";
import { apiRequest } from "@/lib/server/api";
import { isBackendError } from "@/lib/server/backend";
import { ENDPOINTS, type AdvanceRequest, type SessionDetailResponse } from "@/lib/server/contracts";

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
