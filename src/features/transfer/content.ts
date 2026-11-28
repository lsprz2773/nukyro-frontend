/**
 * Transfer evaluation ("Vista 11 — Transferencia del aprendizaje", Figma 280:508…280:901 /
 * 180:4180…180:4377).
 *
 * Situation 1 comes from Figma; the other four use the generic copy Figma shows for them.
 * TODO(backend): load the real situations and save the answers.
 */

export interface Situation {
  title: string;
  text: string;
}

const GENERIC: Situation = {
  title: "Situación de transferencia",
  text: "Lee el contexto de esta situación y registra tu respuesta de acuerdo con sus indicaciones.",
};

export const SITUATIONS: readonly Situation[] = [
  {
    title: "Un cambio en el programa de becas",
    text: "El programa incorpora a un proveedor externo para apoyar la operación. Tu equipo debe proponer cómo organizar la colaboración y el manejo de la información.",
  },
  GENERIC,
  GENERIC,
  GENERIC,
  GENERIC,
];

export const TIP = "Lee cada situación y responde con tu propio criterio.";

export type SituationStatus = "current" | "answered" | "pending";

/** "01", "02"… as written in Figma. */
export const pad = (n: number) => String(n).padStart(2, "0");

export const isAnswered = (answer: string | undefined) => Boolean(answer?.trim());

/** Answer used by the preview frames that show answered situations ("Ejemplo ilustrativo"). */
export const SAMPLE_ANSWER =
  "Acordar con el proveedor qué datos necesita, para qué los usará y quién podrá consultarlos.";

/** `?state=` values of the transfer preview (one per Figma frame). */
export const TRANSFER_STATES = ["situation", "pending", "confirm"] as const;
export type TransferState = (typeof TRANSFER_STATES)[number];
