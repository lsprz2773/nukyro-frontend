import type { AssessmentQuestion } from "@/lib/assessment";
import { ROUTES } from "@/lib/routes";

/**
 * Final evaluations with the postest design ("Vista 10 — Postest", Figma 280:395 / 180:4082): the
 * postest itself and the causal understanding evaluation, which has no Figma view and reuses it.
 *
 * The questions come from the backend (`GET .../assessments/{kind}`). `SAMPLE_QUESTIONS` only
 * feeds the development preview: question 1 comes from Figma, questions 2–4 are sample content.
 */

const sample = (title: string, options: string[]): Omit<AssessmentQuestion, "key"> => ({
  title,
  short: title,
  options: options.map((text, index) => ({ key: "abc"[index], text, short: text })),
});

export const SAMPLE_QUESTIONS: readonly AssessmentQuestion[] = [
  sample("Antes de compartir datos de estudiantes, ¿qué conviene revisar?", [
    "La autorización, el propósito y los datos necesarios para la solicitud.",
    "Únicamente que la persona solicitante trabaje en la institución.",
    "Que el archivo esté listo para enviarse por correo.",
  ]),
  sample("¿Qué información conviene incluir en un reporte para el coordinador?", [
    "Toda la información disponible de cada estudiante.",
    "Solo los datos necesarios para el propósito del reporte.",
    "Los datos que resulten más fáciles de exportar.",
  ]),
  sample("¿Qué harías si una solicitud de datos no tiene un propósito claro?", [
    "Compartir los datos y aclarar el propósito después.",
    "Ignorar la solicitud sin avisar a nadie.",
    "Pedir que se aclaren el propósito y la autorización antes de responder.",
  ]),
  sample("¿Qué alternativa protege mejor la privacidad de los becarios?", [
    "Usar información anonimizada cuando sea suficiente.",
    "Publicar los datos en un espacio compartido del equipo.",
    "Enviar el listado completo a quien lo solicite.",
  ]),
].map((question, index) => ({ key: `sample${index + 1}`, ...question }));

/** Kinds of evaluation drawn with the postest design. */
export type FinalEvaluationKind = "posttest" | "causal";

/** Copy and navigation of each evaluation. */
export interface FinalEvaluationCopy {
  eyebrow: string;
  title: string;
  /** "POSTEST · CASO DE BECAS · PREGUNTA 01". */
  questionEyebrow: (number: string) => string;
  subtitle: string;
  progressLabel: string;
  mobile: { navigation: string; title: string; highlight: string; subtitle: string; about: string };
  finishLabel: string;
  /** "Anterior" on the first question. */
  back: string;
  /** After the evaluation is sent. */
  next: string;
}

export const FINAL_EVALUATIONS: Record<FinalEvaluationKind, FinalEvaluationCopy> = {
  posttest: {
    eyebrow: "EVALUACIÓN POSTERIOR",
    title: "Revisa lo aprendido",
    questionEyebrow: (number) => `POSTEST · CASO DE BECAS · PREGUNTA ${number}`,
    subtitle: "Responde según lo aprendido durante el caso de becas. Selecciona una alternativa.",
    progressLabel: "Preguntas del postest",
    mobile: {
      navigation: "Evaluación  /  Postest",
      title: "Revisa lo",
      highlight: "aprendido",
      subtitle: "Postest · Caso de becas",
      about: "Responde según lo aprendido durante el caso de becas.",
    },
    finishLabel: "Finalizar postest",
    back: ROUTES.journey,
    next: ROUTES.transfer,
  },
  causal: {
    eyebrow: "COMPRENSIÓN CAUSAL",
    title: "Relaciona causas y consecuencias",
    questionEyebrow: (number) => `COMPRENSIÓN CAUSAL · CASO DE BECAS · PREGUNTA ${number}`,
    subtitle: "Responde según lo que ocurrió en tu recorrido por el caso. Selecciona una alternativa.",
    progressLabel: "Preguntas de comprensión causal",
    mobile: {
      navigation: "Evaluación  /  Comprensión causal",
      title: "Relaciona",
      highlight: "causas",
      subtitle: "Comprensión causal · Caso de becas",
      about: "Responde según lo que ocurrió en tu recorrido por el caso.",
    },
    finishLabel: "Finalizar evaluación",
    back: ROUTES.transfer,
    next: ROUTES.summary,
  },
};

export const TIP = "Lee con calma y responde con tu propio criterio.";
export const HINT = "Puedes revisar tus respuestas antes de finalizar.";

/** "01", "02"… as written in Figma. */
export const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Questions shown in "Tu avance": three numbers around the current one, then "…" when more
 * questions follow (Figma: "01 02 03 …").
 */
export function visibleQuestions(index: number, total: number): {
  numbers: number[];
  more: boolean;
} {
  const size = Math.min(3, total);
  const start = Math.min(Math.max(index - 1, 0), total - size);
  const numbers = Array.from({ length: size }, (_, i) => start + i);
  return { numbers, more: start + size < total };
}
