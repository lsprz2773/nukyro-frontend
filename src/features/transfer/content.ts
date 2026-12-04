import type { AssessmentQuestion, Answers, OptionLetter } from "@/lib/assessment";

/**
 * Transfer evaluation ("Vista 11 — Transferencia del aprendizaje", Figma 280:508…280:901 /
 * 180:4180…180:4377).
 *
 * Each situation is a question of `GET .../assessments/transfer`, answered by choosing an
 * alternative: the backend takes no free text from the participant, so the answer box of the
 * design became the postest's alternatives. `SAMPLE_QUESTIONS` only feeds the development preview:
 * situation 1 comes from Figma, the others are sample content.
 */

/** Text under the title of every situation (the backend sends only the situation itself). */
export const SITUATION_HINT = "Elige la alternativa que mejor aplica los principios del caso a esta situación.";

const sample = (title: string, options: string[]): Omit<AssessmentQuestion, "key"> => ({
  title,
  short: title,
  options: options.map((text, index) => ({ key: "abc"[index], text, short: text })),
});

export const SAMPLE_QUESTIONS: readonly AssessmentQuestion[] = [
  sample("El programa incorpora a un proveedor externo para apoyar la operación. ¿Cómo organizas el manejo de la información?", [
    "Acordar con el proveedor qué datos necesita, para qué los usará y quién podrá consultarlos.",
    "Darle acceso a toda la base para que no le falte nada.",
    "Enviarle los datos por correo cuando los pida.",
  ]),
  sample("Una universidad ficticia quiere usar las calificaciones de sus estudiantes para un estudio. ¿Qué conviene hacer?", [
    "Usarlas sin avisar, porque ya están en el sistema.",
    "Informar el nuevo propósito y usar datos anonimizados cuando sea posible.",
    "Publicarlas para que el estudio sea transparente.",
  ]),
  sample("Una app de salud ficticia detecta un error que afecta a algunos usuarios. ¿Qué conviene hacer?", [
    "Esperar a que alguien lo reporte.",
    "Corregirlo sin decir nada.",
    "Avisar a las personas afectadas y corregirlo cuanto antes.",
  ]),
  sample("Un municipio ficticio automatiza la asignación de apoyos. ¿Qué conviene revisar?", [
    "Que el sistema trate de forma justa a los distintos grupos y que una persona revise los casos dudosos.",
    "Solo que el sistema sea rápido.",
    "Que nadie pueda reclamar una decisión.",
  ]),
  sample("Una tienda en línea ficticia quiere guardar los datos de quienes cerraron su cuenta. ¿Qué conviene hacer?", [
    "Conservarlos sin límite de tiempo.",
    "Eliminar o anonimizar lo innecesario y fijar un plazo para lo demás.",
    "Guardarlos sin mencionarlo en el aviso de privacidad.",
  ]),
].map((question, index) => ({ key: `sample${index + 1}`, ...question }));

export const TIP = "Lee cada situación y responde con tu propio criterio.";

export type SituationStatus = "current" | "answered" | "pending";

/** "01", "02"… as written in Figma. */
export const pad = (n: number) => String(n).padStart(2, "0");

export const isAnswered = (answer: OptionLetter | undefined) => Boolean(answer);

/** Answers of the preview frames that show answered situations ("Ejemplo ilustrativo"). */
export const SAMPLE_ANSWER: OptionLetter = "A";

export type { Answers };

/** `?state=` values of the transfer preview (one per Figma frame). */
export const TRANSFER_STATES = ["situation", "pending", "confirm"] as const;
export type TransferState = (typeof TRANSFER_STATES)[number];
