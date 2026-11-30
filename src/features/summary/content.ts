import type { IconName } from "@/components/icons/Icon";
import type { StatusBadgeTone } from "@/components/ui/StatusBadge";
import type { NukyoState } from "@/lib/nukyo";
import { nukyoForSummary } from "@/lib/nukyo-state";
import { ROUTES, type Route } from "@/lib/routes";
import type { SummaryResponse } from "@/lib/server/contracts";
import type { FinalEvaluationStatus, FinalKind } from "@/lib/server/final-evaluations";

/**
 * Results summary ("Vista 12 — Resumen", Figma 280:922, 280:1082, 280:1245 / 176:551, 180:4485,
 * 180:4590), built from the backend on the server (the page) and kept out of the Client
 * Components so the page can call it:
 * - `GET /summary` answered: the results (`available`), or `comparison-pending` when the pretest or
 *   the postest has no score;
 * - `GET /summary` answered 409: a final evaluation is still pending (`pending`). The backend gives
 *   no partial scores, so only whether each evaluation was sent is shown.
 * The client never scores: it shows what the backend computed.
 */

export const TIP = "Usa estos resultados para reconocer qué puedes seguir aprendiendo.";

/** States of the summary; also the `?state=` values of its preview (one per Figma frame). */
export const SUMMARY_STATES = ["available", "pending", "comparison-pending"] as const;
export type SummaryState = (typeof SUMMARY_STATES)[number];

export interface Badge {
  tone: StatusBadgeTone;
  icon: IconName;
  text: string;
}

export interface Score {
  label: string;
  value: string;
}

/** A consequence of the case, with the decisions that caused it. */
export interface ConsequenceLine {
  title: string;
  /** "Causado por: …", or `null` when the backend gives no cause. */
  causes: string | null;
}

export interface SummaryContent {
  state: SummaryState;
  /** Sample data of the development preview: marked as "Ejemplo ilustrativo". */
  illustrative: boolean;
  notice: { tone: "success" | "warning"; icon: IconName; text: string; mobile: string };
  /** "Evaluaciones · Antes y después" (desktop badge) and "Evaluaciones" (mobile line). */
  evaluations: { badge: Badge; mobile: string };
  pretest: Score;
  posttest: Score;
  /** "Cambio observado: …" or why the comparison is not available. */
  change: string;
  /** "Aplicación a situaciones nuevas". */
  transfer: { text: string; badge: Badge; mobile: string };
  /** Causal understanding: "Decisiones y consecuencias" (desktop) / "Comprensión de tu recorrido" (mobile). */
  causal: { text: string; badge: Badge; mobile: string };
  /** Short account of the decisions and consequences; the detail is in "Tu recorrido". */
  decisions: {
    text: string;
    justifications: string | null;
    consequences: readonly ConsequenceLine[];
    /** "Y N consecuencias más en tu recorrido." when the list is cut. */
    more: string | null;
  };
  action: { label: string; href: Route; icon: IconName };
  /** Nukyo celebrates the results and points to what is pending. */
  nukyo: NukyoState;
}

/** What the page read from the backend. */
export type SummaryInput =
  | { status: "results"; summary: SummaryResponse }
  | { status: "pending"; evaluations: readonly FinalEvaluationStatus[] };

/** Consequences listed in the summary card; the rest are in "Tu recorrido". */
export const MAX_CONSEQUENCES = 3;

const NUMBER = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 2 });

const NO_RESULT = "Sin resultado";

function plural(count: number, one: string, many: string): string {
  return `${NUMBER.format(count)} ${count === 1 ? one : many}`;
}

/** "60 / 100" (the backend scores out of 100, with up to two decimals). */
export function formatScore(score: number): string {
  return `${NUMBER.format(score)} / 100`;
}

/** "Cambio observado: +20 puntos porcentuales", with the sign of the difference. */
export function formatChange(difference: number): string {
  const sign = difference > 0 ? "+" : difference < 0 ? "−" : "";
  const size = Math.abs(difference);
  return `Cambio observado: ${sign}${NUMBER.format(size)} ${size === 1 ? "punto porcentual" : "puntos porcentuales"}`;
}

/** Text of "Causado por: A, B". */
function causesOf(causes: readonly { title: string }[]): string | null {
  return causes.length > 0 ? `Causado por: ${causes.map((cause) => cause.title).join(", ")}` : null;
}

const AVAILABLE_BADGE: Badge = { tone: "success", icon: "check", text: "Resultado disponible" };
const NOT_INCLUDED_BADGE: Badge = { tone: "info", icon: "info", text: "No aplica" };
const SENT_BADGE: Badge = { tone: "info", icon: "send", text: "Enviada" };
const PENDING_BADGE: Badge = { tone: "warning", icon: "clock", text: "Pendiente" };

// --- Results (`GET /summary` answered) ---

function resultOf(summary: SummaryResponse, type: FinalKind) {
  return summary.results.find((result) => result.type === type);
}

function transferResult(summary: SummaryResponse): SummaryContent["transfer"] {
  const result = resultOf(summary, "transfer");
  if (!result) {
    return { text: "Esta sesión no incluyó situaciones nuevas.", badge: NOT_INCLUDED_BADGE, mobile: "No aplica" };
  }
  return {
    text: `${NUMBER.format(result.correct_count)} de ${NUMBER.format(result.total)} respuestas correctas en las situaciones nuevas.`,
    badge: AVAILABLE_BADGE,
    mobile: "✓ Resultado disponible",
  };
}

function causalResult(summary: SummaryResponse): SummaryContent["causal"] {
  const result = resultOf(summary, "causal");
  if (!result) {
    return {
      text: "Tu recorrido no incluyó preguntas sobre la relación entre decisiones y consecuencias.",
      badge: NOT_INCLUDED_BADGE,
      mobile: "No aplica",
    };
  }
  return {
    text: `${NUMBER.format(result.correct_count)} de ${NUMBER.format(result.total)} respuestas correctas sobre la relación entre tus decisiones y sus consecuencias.`,
    badge: AVAILABLE_BADGE,
    mobile: "✓ Resultado disponible",
  };
}

function decisionsOf(summary: SummaryResponse): SummaryContent["decisions"] {
  const decisions = plural(summary.decisions.length, "decisión tomada", "decisiones tomadas");
  const consequences = plural(summary.consequences.length, "consecuencia", "consecuencias");
  const { correct_count, total } = summary.justifications;
  const hidden = summary.consequences.length - MAX_CONSEQUENCES;
  return {
    text: `${decisions} · ${consequences}`,
    justifications:
      total > 0 ? `Justificaciones adecuadas: ${NUMBER.format(correct_count)} de ${NUMBER.format(total)}` : null,
    consequences: summary.consequences.slice(0, MAX_CONSEQUENCES).map((consequence) => ({
      title: consequence.title,
      causes: causesOf(consequence.causes),
    })),
    more: hidden > 0 ? `Y ${plural(hidden, "consecuencia más", "consecuencias más")} en tu recorrido.` : null,
  };
}

/** Why the comparison waits: which of the two scores is missing. */
function missingScores(summary: SummaryResponse): string {
  const missing = [summary.pretest_score === null && "pretest", summary.posttest_score === null && "postest"].filter(
    Boolean,
  );
  return missing.length === 2
    ? "Comparación no disponible: faltan los resultados del pretest y del postest."
    : `Comparación no disponible: falta el resultado del ${missing[0]}.`;
}

function results(summary: SummaryResponse): SummaryContent {
  const { pretest_score: pre, posttest_score: post, difference } = summary;
  const comparable = pre !== null && post !== null;
  const state: SummaryState = comparable ? "available" : "comparison-pending";
  return {
    state,
    illustrative: false,
    notice: comparable
      ? {
          tone: "success",
          icon: "check",
          text: "Tus evaluaciones están respondidas. La encuesta de utilidad sigue siendo voluntaria.",
          mobile: "✓ Tus evaluaciones están respondidas. La encuesta de utilidad sigue siendo voluntaria.",
        }
      : {
          tone: "warning",
          icon: "clock",
          text: "Tus evaluaciones están enviadas, pero falta un resultado para comparar antes y después.",
          mobile: "○ Tus evaluaciones están enviadas, pero falta un resultado para comparar antes y después.",
        },
    evaluations: comparable
      ? { badge: { tone: "success", icon: "check", text: "Evaluaciones respondidas" }, mobile: "✓ Evaluaciones respondidas" }
      : { badge: { tone: "warning", icon: "clock", text: "Comparación pendiente" }, mobile: "○ Comparación pendiente" },
    pretest:
      pre === null
        ? { label: "Pretest · Enviada", value: NO_RESULT }
        : { label: "Pretest · Resultado disponible", value: formatScore(pre) },
    posttest:
      post === null
        ? { label: "Postest · Enviada", value: NO_RESULT }
        : { label: "Postest · Resultado disponible", value: formatScore(post) },
    change: comparable ? formatChange(difference ?? post - pre) : missingScores(summary),
    transfer: transferResult(summary),
    causal: causalResult(summary),
    decisions: decisionsOf(summary),
    action: { label: "Volver al inicio", href: ROUTES.welcome, icon: "home" },
    nukyo: nukyoForSummary(state),
  };
}

// --- Final evaluations pending (`GET /summary` answered 409) ---

const STAGE_TEXT: Record<"transfer" | "causal", { sent: string; pending: string; missing: string }> = {
  transfer: {
    sent: "Tus respuestas a las situaciones nuevas están registradas. El resultado aparecerá al enviar todas las evaluaciones.",
    pending: "Responde las situaciones nuevas para conocer tu resultado.",
    missing: "Esta sesión no incluye situaciones nuevas.",
  },
  causal: {
    sent: "Tus respuestas sobre tu recorrido están registradas. El resultado aparecerá al enviar todas las evaluaciones.",
    pending: "Responde las preguntas sobre la relación entre tus decisiones y sus consecuencias.",
    missing: "Tu recorrido no incluye preguntas sobre la relación entre decisiones y consecuencias.",
  },
};

function stageOf(kind: "transfer" | "causal", status: FinalEvaluationStatus | undefined) {
  const copy = STAGE_TEXT[kind];
  if (!status) return { text: copy.missing, badge: NOT_INCLUDED_BADGE, mobile: "No aplica" };
  return status.submitted
    ? { text: copy.sent, badge: SENT_BADGE, mobile: "↥ Enviada" }
    : { text: copy.pending, badge: PENDING_BADGE, mobile: "○ Pendiente" };
}

function pending(evaluations: readonly FinalEvaluationStatus[]): SummaryContent {
  const byKind = (kind: FinalKind) => evaluations.find((evaluation) => evaluation.kind === kind);
  // The evaluations come in the backend's order: "Continuar evaluación" opens the first one not sent.
  const next = evaluations.find((evaluation) => !evaluation.submitted);
  const count = evaluations.filter((evaluation) => !evaluation.submitted).length;
  const pendingText =
    count === 1 ? "Tienes una evaluación pendiente." : `Tienes ${NUMBER.format(count)} evaluaciones pendientes.`;
  const notice = `${pendingText} Consulta los resultados disponibles y continúa cuando quieras.`;
  const badge = count === 1 ? "Hay una evaluación pendiente" : `Hay ${NUMBER.format(count)} evaluaciones pendientes`;
  const posttest = byKind("posttest");
  return {
    state: "pending",
    illustrative: false,
    notice: { tone: "warning", icon: "clock", text: notice, mobile: `○ ${notice}` },
    evaluations: { badge: { tone: "warning", icon: "clock", text: badge }, mobile: `○ ${badge}` },
    // The backend shows no score until every final evaluation is sent.
    pretest: { label: "Pretest · Enviada", value: NO_RESULT },
    posttest: {
      label: `Postest · ${!posttest ? "No aplica" : posttest.submitted ? "Enviada" : "Pendiente"}`,
      value: NO_RESULT,
    },
    change: "Comparación no disponible: los resultados aparecen al enviar las evaluaciones finales.",
    transfer: stageOf("transfer", byKind("transfer")),
    causal: stageOf("causal", byKind("causal")),
    decisions: {
      text: "Tus decisiones y sus consecuencias se muestran al enviar las evaluaciones finales.",
      justifications: null,
      consequences: [],
      more: null,
    },
    action: { label: "Continuar evaluación", href: next ? ROUTES[next.kind] : ROUTES.posttest, icon: "arrow-right" },
    nukyo: nukyoForSummary("pending"),
  };
}

/** The summary as the view shows it, from what the backend answered. */
export function summaryContentOf(input: SummaryInput): SummaryContent {
  return input.status === "results" ? results(input.summary) : pending(input.evaluations);
}
