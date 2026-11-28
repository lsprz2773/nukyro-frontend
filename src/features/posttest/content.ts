/**
 * Final evaluation ("Vista 10 — Postest", Figma 280:395 / 180:4082).
 *
 * Figma shows question 01 and a progress of "01 02 03 …". Question 1 comes from Figma; questions
 * 2–4 are sample content written to complete the flow. TODO(backend): load the real questions and
 * save the answers.
 */

export const OPTION_LETTERS = ["A", "B", "C"] as const;
export type OptionLetter = (typeof OPTION_LETTERS)[number];

export interface PosttestQuestion {
  title: string;
  options: readonly [string, string, string];
}

export const QUESTIONS: readonly PosttestQuestion[] = [
  {
    title: "Antes de compartir datos de estudiantes, ¿qué conviene revisar?",
    options: [
      "La autorización, el propósito y los datos necesarios para la solicitud.",
      "Únicamente que la persona solicitante trabaje en la institución.",
      "Que el archivo esté listo para enviarse por correo.",
    ],
  },
  {
    title: "¿Qué información conviene incluir en un reporte para el coordinador?",
    options: [
      "Toda la información disponible de cada estudiante.",
      "Solo los datos necesarios para el propósito del reporte.",
      "Los datos que resulten más fáciles de exportar.",
    ],
  },
  {
    title: "¿Qué harías si una solicitud de datos no tiene un propósito claro?",
    options: [
      "Compartir los datos y aclarar el propósito después.",
      "Ignorar la solicitud sin avisar a nadie.",
      "Pedir que se aclaren el propósito y la autorización antes de responder.",
    ],
  },
  {
    title: "¿Qué alternativa protege mejor la privacidad de los becarios?",
    options: [
      "Usar información anonimizada cuando sea suficiente.",
      "Publicar los datos en un espacio compartido del equipo.",
      "Enviar el listado completo a quien lo solicite.",
    ],
  },
];

export type Answers = ReadonlyArray<OptionLetter | undefined>;

export const TIP = "Lee con calma y responde con tu propio criterio.";
export const HINT = "Puedes revisar tus respuestas antes de finalizar.";

/** "01", "02"… as written in Figma. */
export const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Questions shown in "Tu avance": three numbers around the current one, then "…" when more
 * questions follow (Figma: "01 02 03 …").
 */
export function visibleQuestions(index: number, total: number = QUESTIONS.length): {
  numbers: number[];
  more: boolean;
} {
  const size = Math.min(3, total);
  const start = Math.min(Math.max(index - 1, 0), total - size);
  const numbers = Array.from({ length: size }, (_, i) => start + i);
  return { numbers, more: start + size < total };
}
