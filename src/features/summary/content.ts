import type { IconName } from "@/components/icons/Icon";
import type { StatusBadgeTone } from "@/components/ui/StatusBadge";
import type { NukyoState } from "@/lib/nukyo";
import { ROUTES, type Route } from "@/lib/routes";

/**
 * Results summary ("Vista 12 — Resumen", Figma 280:922, 280:1082, 280:1245 / 176:551, 180:4485,
 * 180:4590). The scores are the illustrative values of Figma.
 * TODO(backend): build the summary from the real results of the session.
 */

export const TIP = "Usa estos resultados para reconocer qué puedes seguir aprendiendo.";

/** `?state=` values of the summary preview (one per Figma frame). */
export const SUMMARY_STATES = ["available", "pending", "comparison-pending"] as const;
export type SummaryState = (typeof SUMMARY_STATES)[number];

interface Badge {
  tone: StatusBadgeTone;
  icon: IconName;
  text: string;
}

export interface SummaryContent {
  notice: { tone: "success" | "warning"; icon: IconName; text: string; mobile: string };
  /** "Evaluaciones · Antes y después" (desktop badge) and "Evaluaciones" (mobile line). */
  evaluations: { badge: Badge; mobile: string };
  pretest: { label: string; value: string };
  posttest: { label: string; value: string };
  change: { desktop: string; mobile: string };
  /** "Aplicación a situaciones nuevas". */
  transfer: { text: string; badge: Badge; mobile: string };
  /** "Decisiones y consecuencias" (desktop) / "Comprensión de tu recorrido" (mobile). */
  causal: { text: string; badge: Badge; mobile: string };
  action: { label: string; href: Route; icon: IconName };
  /** Nukyo celebrates the available results and points to what is pending. */
  nukyo: NukyoState;
}

const AVAILABLE: SummaryContent = {
  notice: {
    tone: "success",
    icon: "check",
    text: "Tus evaluaciones están respondidas. La encuesta de utilidad sigue siendo voluntaria.",
    mobile: "✓ Tus evaluaciones están respondidas. La encuesta de utilidad sigue siendo voluntaria.",
  },
  evaluations: {
    badge: { tone: "success", icon: "check", text: "Evaluaciones respondidas" },
    mobile: "✓ Evaluaciones respondidas",
  },
  pretest: { label: "Pretest · Resultado disponible", value: "50 / 100" },
  posttest: { label: "Postest · Resultado disponible", value: "70 / 100" },
  change: {
    desktop: "Cambio observado: +20 puntos porcentuales · Ejemplo ilustrativo",
    mobile: "Cambio observado: +20 puntos porcentuales",
  },
  transfer: {
    text: "4 de 5 respuestas correctas en las situaciones nuevas. Resultado de ejemplo.",
    badge: { tone: "success", icon: "check", text: "Resultado disponible" },
    mobile: "✓ Resultado disponible",
  },
  causal: {
    text: "Consulta tus respuestas sobre las relaciones entre decisiones y consecuencias.",
    badge: { tone: "info", icon: "eye", text: "Comprensión de tu recorrido" },
    mobile: "✓ Resultado disponible",
  },
  action: { label: "Volver al inicio", href: ROUTES.welcome, icon: "home" },
  nukyo: "wink",
};

const PENDING: SummaryContent = {
  notice: {
    tone: "warning",
    icon: "clock",
    text: "Tienes una evaluación pendiente. Consulta los resultados disponibles y continúa cuando quieras.",
    mobile:
      "○ Tienes una evaluación pendiente. Consulta los resultados disponibles y continúa cuando quieras.",
  },
  evaluations: {
    badge: { tone: "warning", icon: "clock", text: "Hay una evaluación pendiente" },
    mobile: "○ Hay una evaluación pendiente",
  },
  pretest: AVAILABLE.pretest,
  posttest: AVAILABLE.posttest,
  change: AVAILABLE.change,
  transfer: {
    text: "Tus respuestas a las cinco situaciones están registradas. El resultado aún no está disponible.",
    badge: { tone: "info", icon: "send", text: "Enviada" },
    mobile: "↥ Enviada",
  },
  causal: {
    text: "Responde las preguntas sobre la relación entre tus decisiones y sus consecuencias.",
    badge: { tone: "warning", icon: "clock", text: "Pendiente" },
    mobile: "○ Pendiente",
  },
  // TODO(backend): open the evaluation that is still pending.
  action: { label: "Continuar evaluación", href: ROUTES.journey, icon: "arrow-right" },
  nukyo: "notify",
};

const COMPARISON_PENDING: SummaryContent = {
  ...PENDING,
  notice: {
    tone: "warning",
    icon: "clock",
    text: "Hay respuestas pendientes y resultados aún no disponibles. Revisa el estado de cada evaluación.",
    mobile:
      "○ Hay respuestas pendientes y resultados aún no disponibles. Revisa el estado de cada evaluación.",
  },
  posttest: { label: "Postest · Enviada", value: "Sin resultado" },
  change: {
    desktop: "Comparación no disponible: falta el resultado del postest.",
    mobile: "Comparación no disponible: falta el resultado del postest.",
  },
};

export const SUMMARY: Record<SummaryState, SummaryContent> = {
  available: AVAILABLE,
  pending: PENDING,
  "comparison-pending": COMPARISON_PENDING,
};
