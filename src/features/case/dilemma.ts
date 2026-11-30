import { OPTION_LETTERS } from "@/lib/assessment";
import type { SessionDetailResponse } from "@/lib/server/contracts";

import { DILEMMA, SUPPORT, type Dilemma } from "./content";

/**
 * The views of the case from `GET /sessions/{id}` (`SessionDetailOut`). The backend decides every
 * consequence; the client only shows the node it is on and what happened so far.
 */

/** The current node of the session, for the simulator and the step view. */
export interface CaseNode {
  sessionId: string;
  nodeKey: string;
  type: string;
  title: string;
  body: string;
  /** `scenario.introduction`. */
  context: string;
  /** Events that happened so far, oldest first. */
  events: readonly { title: string; body: string }[];
}

export function caseNodeOf(detail: SessionDetailResponse): CaseNode {
  return {
    sessionId: detail.id,
    nodeKey: detail.current_node.key,
    type: detail.current_node.type,
    title: detail.current_node.title,
    body: detail.current_node.body,
    context: detail.scenario.introduction,
    events: detail.events,
  };
}

/** A decision node as the simulator shows it: options with letters, and the reasons to justify. */
export function dilemmaOf(detail: SessionDetailResponse): Dilemma {
  const { title, body } = detail.current_node;
  return {
    eyebrow: `DECISIÓN · ${title.toLocaleUpperCase("es")}`,
    short: `Decisión · ${title}`,
    question: title,
    prompt: body,
    tip: DILEMMA.tip,
    context: detail.scenario.introduction,
    scenario: { title, text: body },
    options: detail.options.slice(0, OPTION_LETTERS.length).map((option, index) => ({
      letter: OPTION_LETTERS[index],
      key: option.key,
      title: option.label,
      detail: option.label,
    })),
    reasons: detail.reasons,
  };
}

/** "Información de apoyo": what the panel shows. */
export interface SupportInfo {
  intro: string;
  request: { title: string; text: string; data: readonly string[] };
  permissions: { title: string; questions: readonly string[] };
  criteria: { title: string; text: string };
  tip: string;
}

/**
 * Support for a live decision. The backend sends no support texts per node, so it repeats the
 * situation and offers questions that apply to any dilemma, plus what happened so far.
 */
export function supportOf(dilemma: Dilemma, events: readonly { title: string }[] = []): SupportInfo {
  return {
    intro: SUPPORT.intro,
    request: {
      title: "Situación actual",
      text: dilemma.prompt,
      data: events.map((event) => event.title),
    },
    permissions: {
      title: "Preguntas para decidir",
      questions: [
        "¿Quiénes resultan afectados por cada opción?",
        "¿Qué información necesita realmente cada persona?",
        "¿Qué alternativas reducen el daño posible?",
      ],
    },
    criteria: SUPPORT.criteria,
    tip: SUPPORT.tip,
  };
}
