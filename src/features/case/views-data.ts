import type { IconName } from "@/components/icons/Icon";
import { consequenceOf, decisionDetailOf, type ConsequenceItem, type DecisionDetail } from "@/lib/consequences";
import type { SummaryResponse } from "@/lib/server/contracts";

import { JOURNEY, OUTCOME } from "./content";

/**
 * What the outcome and journey views show, built from the backend on the server (the pages) or
 * from the design sample. Kept out of the Client Components so the pages can call it.
 */

export interface Effect {
  title: string;
  text: string;
  icon: IconName;
  image: string;
}

/** The outcome as the view shows it: the node the backend reached and what happened before. */
export interface Outcome {
  title: string;
  text: string;
  effects: readonly Effect[];
  /** Sample copy of the design (development preview). */
  illustrative: boolean;
}

export const SAMPLE_OUTCOME: Outcome = { title: OUTCOME.title, text: OUTCOME.text, effects: OUTCOME.effects, illustrative: true };

/** The outcome node of the session and its events, from `GET /sessions/{id}`. */
export function outcomeOf(node: { title: string; body: string }, events: readonly { title: string; body: string }[]): Outcome {
  return {
    title: node.title,
    text: node.body,
    effects: events.map((event) => ({
      title: event.title,
      text: event.body,
      icon: "alert",
      image: "/images/activity-analyze.png",
    })),
    illustrative: false,
  };
}

/** One step of "Tu recorrido". */
export interface JourneyStep {
  mark: string;
  title: string;
  text: string;
  done: boolean;
  /** Reasons, feedback and references of a decision (only once the summary is available). */
  detail?: DecisionDetail;
}

/**
 * The journey as the view shows it. The backend keeps the decisions and their feedback hidden
 * until the final evaluations are sent (they would reveal answers), so before that the journey
 * lists what happened (the events and the outcome) and points to the summary.
 */
export interface Journey {
  steps: readonly JourneyStep[];
  /** The final evaluations are sent: the steps are the decisions, with their feedback. */
  complete: boolean;
  /** Consequences of the case, causal or risk (only once the summary is available). */
  consequences: readonly ConsequenceItem[];
}

export const SAMPLE_JOURNEY: Journey = { steps: JOURNEY.steps, complete: false, consequences: [] };

/** Before the final evaluations: the events of the session and the outcome it reached. */
export function journeyBeforeSummary(
  events: readonly { title: string; body: string }[],
  outcome: { title: string },
): Journey {
  const steps: JourneyStep[] = events.map((event, index) => ({
    mark: String(index + 1),
    title: event.title,
    text: event.body,
    done: true,
  }));
  steps.push({ mark: "✓", title: outcome.title, text: "Desenlace del caso.", done: true });
  return { steps, complete: false, consequences: [] };
}

/** After the final evaluations: each decision with the chosen option, its detail, and the consequences. */
export function journeyFromSummary(summary: Pick<SummaryResponse, "decisions" | "consequences">): Journey {
  return {
    complete: true,
    steps: summary.decisions.map((decision, index) => ({
      mark: String(index + 1),
      title: decision.title,
      text: `Elegiste: ${decision.option_label}`,
      done: true,
      detail: decisionDetailOf(decision),
    })),
    consequences: summary.consequences.map(consequenceOf),
  };
}
