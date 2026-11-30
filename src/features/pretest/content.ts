/**
 * Initial evaluation ("Vista 03 — Evaluación inicial", Figma 277:795…277:1316 / 180:3073…180:3493).
 *
 * The real questions come from the backend (`GET .../assessments/pretest`, see src/lib/assessment.ts).
 * `SAMPLE_QUESTIONS` only feeds the development preview (`?state=`): questions 1 and 5 and every
 * answer shown in the review screen come from Figma, the other options of questions 2–4 are
 * sample content written to complete the flow ("Contenido ilustrativo").
 */
import type { AssessmentQuestion, Answers, OptionLetter } from "@/lib/assessment";

export { OPTION_LETTERS, answeredCount, optionIndex } from "@/lib/assessment";
export type { Answers, OptionLetter } from "@/lib/assessment";

/** Sample question of the preview, with the short texts of the Figma review screen. */
interface SampleQuestion {
  title: string;
  short: string;
  options: readonly { text: string; short: string }[];
}

const SAMPLE: readonly SampleQuestion[] = [
  {
    title: "¿Qué significa que un sistema de IA sea transparente?",
    short: "¿Qué significa que una IA sea transparente?",
    options: [
      {
        text: "Que permita conocer cómo se toman sus decisiones y sus limitaciones.",
        short: "Conocer cómo decide y cuáles son sus limitaciones.",
      },
      {
        text: "Que sus decisiones se acepten sin necesidad de revisarlas.",
        short: "Aceptar sus decisiones sin revisarlas.",
      },
      {
        text: "Que publique todos los datos personales que utiliza.",
        short: "Publicar todos los datos personales que utiliza.",
      },
      {
        text: "Que siempre produzca el mismo resultado.",
        short: "Producir siempre el mismo resultado.",
      },
    ],
  },
  {
    title: "¿Cómo deben utilizarse los datos personales?",
    short: "¿Cómo deben utilizarse los datos personales?",
    options: [
      {
        text: "Para cualquier fin que la organización considere útil.",
        short: "Para cualquier fin que se considere útil.",
      },
      {
        text: "Solo mientras nadie lo note.",
        short: "Solo mientras nadie lo note.",
      },
      {
        text: "Para la finalidad que se informó a las personas.",
        short: "Para la finalidad informada.",
      },
      {
        text: "Para venderlos a otras organizaciones.",
        short: "Para venderlos a otras organizaciones.",
      },
    ],
  },
  {
    title: "¿Qué permite examinar la equidad de un sistema?",
    short: "¿Qué permite examinar la equidad de un sistema?",
    options: [
      {
        text: "Medir solo qué tan rápido responde.",
        short: "Medir solo su velocidad.",
      },
      {
        text: "Comparar sus efectos en diferentes grupos de personas.",
        short: "Comparar sus efectos en diferentes grupos.",
      },
      {
        text: "Revisar únicamente el costo de operarlo.",
        short: "Revisar únicamente su costo.",
      },
      {
        text: "Preguntar a quienes lo programaron si es justo.",
        short: "Preguntar a quienes lo programaron.",
      },
    ],
  },
  {
    title: "¿Qué aporta la supervisión humana?",
    short: "¿Qué aporta la supervisión humana?",
    options: [
      {
        text: "Hace innecesario documentar el sistema.",
        short: "Evitar documentar el sistema.",
      },
      {
        text: "Garantiza que el sistema nunca se equivoque.",
        short: "Garantizar que nunca se equivoque.",
      },
      {
        text: "Elimina la necesidad de pruebas.",
        short: "Eliminar las pruebas.",
      },
      {
        text: "Permite revisar decisiones y atender sus consecuencias.",
        short: "Revisar decisiones y atender sus consecuencias.",
      },
    ],
  },
  {
    title: "¿Qué práctica ayuda a proteger los datos personales?",
    short: "¿Qué práctica ayuda a proteger los datos personales?",
    options: [
      {
        text: "Recabar únicamente los datos necesarios para una finalidad definida.",
        short: "Recabar solo los datos necesarios para una finalidad definida.",
      },
      {
        text: "Conservar todos los datos sin establecer un plazo.",
        short: "Conservar todos los datos sin establecer un plazo.",
      },
      {
        text: "Compartir los datos con cualquier persona que los solicite.",
        short: "Compartirlos con cualquier persona que los solicite.",
      },
      {
        text: "Usar los datos para cualquier propósito futuro.",
        short: "Usarlos para cualquier propósito futuro.",
      },
    ],
  },
];

/** Questions of the preview, with keys like the ones the backend sends. */
export const SAMPLE_QUESTIONS: readonly AssessmentQuestion[] = SAMPLE.map((question, index) => ({
  key: `sample${index + 1}`,
  title: question.title,
  short: question.short,
  options: question.options.map((option, letter) => ({ key: "abcd"[letter], ...option })),
}));

/** Answers of the Figma example (review screen): 1·A, 2·C, 3·B, 4·D, 5·B. */
export const SAMPLE_ANSWERS: Answers = ["A", "C", "B", "D", "B"] satisfies OptionLetter[];

/** Screens of the flow. `question` shows `index`; the rest follow the review. */
export type PretestScreen = "question" | "review" | "sending" | "error" | "sent";

/** `?state=` values of the development preview (one per Figma frame). */
export const PRETEST_STATES = [
  "question",
  "last-question",
  "review",
  "sending",
  "error",
  "sent",
] as const;
export type PretestState = (typeof PRETEST_STATES)[number];

export const STAGE = { current: 3, total: 12 } as const;

/** How long the simulated sending of the preview lasts. */
export const SIMULATED_SEND_MS = 1500;
