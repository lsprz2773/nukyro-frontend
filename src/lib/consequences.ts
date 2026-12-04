import type { IconName } from "@/components/icons/Icon";
import type { StatusBadgeTone } from "@/components/ui/StatusBadge";
import type { SummaryResponse } from "@/lib/server/contracts";

/**
 * How the views present what the backend says about the decisions of a session (`GET /summary`):
 * the consequences (causal or risk, RF-041), the feedback (by category and scope, RF-043) and the
 * references (RF-044..048). Only text; the backend decides everything and the client never infers
 * a link the scenario does not define.
 */

type SummaryDecision = SummaryResponse["decisions"][number];
type SummaryConsequence = SummaryResponse["consequences"][number];
type SummaryReference = SummaryDecision["references"][number];

/** Category of a feedback or a reference, as it comes: no ethical code is presented as law. */
export const CATEGORY: Record<string, string> = {
  ethical: "Ética",
  professional: "Profesional",
  normative: "Normativa",
  legal: "Legal",
};

export function categoryOf(category: string): string {
  return CATEGORY[category] ?? category;
}

// --- Consequences ---

export interface Relation {
  /** "Consecuencia causal" or "Riesgo". */
  label: string;
  /** What the label means, for the participant. */
  note: string;
  tone: StatusBadgeTone;
  icon: IconName;
}

const RELATIONS: Record<string, Relation> = {
  causal: {
    label: "Consecuencia causal",
    note: "En este caso, tus decisiones la provocaron.",
    tone: "info",
    icon: "arrow-right",
  },
  risk: {
    label: "Riesgo",
    note: "Tus decisiones la hicieron más probable, pero no era seguro que ocurriera.",
    tone: "warning",
    icon: "alert",
  },
};

/** An unknown relation claims no causality (RF-041: no link the scenario does not define). */
const UNKNOWN_RELATION: Relation = {
  label: "Relación con tus decisiones",
  note: "El caso relaciona este efecto con tus decisiones.",
  tone: "info",
  icon: "info",
};

export function relationOf(relationType: string): Relation {
  return RELATIONS[relationType] ?? UNKNOWN_RELATION;
}

/** A consequence of the case: what happened, whether it was caused or only a risk, and why. */
export interface ConsequenceItem {
  title: string;
  explanation: string;
  relation: Relation;
  /** "Relacionada con: A, B", or `null` when the backend gives no decision. */
  causes: string | null;
}

/** "Causado por" for a causal consequence; a risk was not caused, only made more likely. */
function causesOf(consequence: SummaryConsequence): string | null {
  if (consequence.causes.length === 0) return null;
  const titles = consequence.causes.map((cause) => cause.title).join(", ");
  if (consequence.relation_type === "causal") return `Causado por: ${titles}`;
  if (consequence.relation_type === "risk") return `Más probable por: ${titles}`;
  return `Relacionada con: ${titles}`;
}

export function consequenceOf(consequence: SummaryConsequence): ConsequenceItem {
  return {
    title: consequence.title,
    explanation: consequence.explanation,
    relation: relationOf(consequence.relation_type),
    causes: causesOf(consequence),
  };
}

// --- Feedback ---

export interface FeedbackLine {
  /** "Ética · Sobre esta decisión". */
  label: string;
  body: string;
}

const SCOPE: Record<string, string> = {
  decision: "Sobre esta decisión",
  option: "Sobre la opción que elegiste",
};

function feedbackOf(item: SummaryDecision["feedback"][number]): FeedbackLine {
  const scope = SCOPE[item.scope];
  return { label: scope ? `${categoryOf(item.category)} · ${scope}` : categoryOf(item.category), body: item.body };
}

// --- References ---

export interface ReferenceLine {
  /** "Ética", "Legal"… */
  category: string;
  title: string;
  /** Source, section, version and validity that the backend gives, joined with " · ". */
  meta: string;
  /** Only for law: where it applies (RF-048). A legal provision is never shown as universal. */
  scope: string | null;
  /** Only `http(s)` links; anything else is not shown. */
  url: string | null;
}

const DATE = new Intl.DateTimeFormat("es-MX", { dateStyle: "long", timeZone: "UTC" });

/** "1 de enero de 2025" from `2025-01-01`; the text as it comes when it is not a date. */
function dateOf(value: string): string {
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00Z` : value);
  return Number.isNaN(date.getTime()) ? value : DATE.format(date);
}

function safeUrl(url: string | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : null;
  } catch {
    return null;
  }
}

export function referenceOf(reference: SummaryReference): ReferenceLine {
  const meta = [
    reference.source,
    reference.section && `Sección: ${reference.section}`,
    reference.version_label && `Versión: ${reference.version_label}`,
    reference.valid_from && `Vigente desde el ${dateOf(reference.valid_from)}`,
  ].filter(Boolean);
  return {
    category: categoryOf(reference.category),
    title: reference.title,
    meta: meta.join(" · "),
    scope: reference.is_law
      ? (reference.scope_note ?? "Aplica solo en la jurisdicción que la emitió; no es una regla universal.")
      : null,
    url: safeUrl(reference.url),
  };
}

// --- One decision ---

/** What the participant chose and why, and what the case says about it. */
export interface DecisionDetail {
  reasons: readonly string[];
  feedback: readonly FeedbackLine[];
  references: readonly ReferenceLine[];
}

export function decisionDetailOf(decision: SummaryDecision): DecisionDetail {
  return {
    reasons: decision.reasons.map((reason) => reason.label),
    feedback: decision.feedback.map(feedbackOf),
    references: decision.references.map(referenceOf),
  };
}
