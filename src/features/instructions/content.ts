import type { IconName } from "@/components/icons/Icon";

/**
 * Copy of the "Instrucciones e información previa" view (Figma 277:395 / 180:1167).
 * The data-use texts are illustrative ("Contenido ilustrativo"): the final privacy notice must
 * replace them before the pilot. TODO(backend): serve the final notice.
 */

export const STAGE = { current: 2, total: 12 } as const;

export const TIP = "Lee la información y avanza cuando estés listo.";

export const JOURNEY = [
  { title: "Evaluación inicial", text: "Responde antes de conocer el caso." },
  { title: "Simulación del caso", text: "Lee, decide y justifica cuando se solicite." },
  { title: "Desenlace y reflexión", text: "Revisa decisiones y consecuencias." },
  { title: "Evaluaciones y resultados", text: "Aplica lo aprendido y consulta tus resultados." },
] as const;

export const HOW_TO = [
  {
    title: "Lee el contexto",
    text: "Revisa la información antes de elegir.",
    icon: "view",
    mobile: { image: "/images/activity-analyze.png" },
  },
  {
    title: "Confirma tus decisiones",
    text: "Puedes cambiar tu selección antes de confirmar. Al confirmarla, queda registrada y no podrás cambiarla en ese punto del recorrido.",
    icon: "check",
    mobile: { icon: "shield-check" },
  },
  {
    title: "Justifica cuando se solicite",
    text: "Completa la justificación obligatoria antes de confirmar.",
    icon: "edit",
    mobile: { icon: "book-open" },
  },
] as const satisfies ReadonlyArray<{
  title: string;
  text: string;
  icon: IconName;
  mobile: { image: string } | { icon: IconName };
}>;

export const DATA_SUMMARY = [
  { title: "Entidad responsable", text: "Entidad responsable del piloto · Por definir.", icon: "shield" },
  {
    title: "Datos recabados",
    text: "Identificador de sesión, progreso, decisiones, justificaciones y evaluaciones.",
    icon: "list",
  },
  {
    title: "Finalidades",
    text: "Ejecutar la experiencia educativa y evaluar los resultados del piloto.",
    icon: "target",
  },
  { title: "Conservación", text: "Plazo y condiciones aplicables al piloto · Por definir.", icon: "clock" },
  {
    title: "Contacto y derechos",
    text: "Canal para solicitar acceso, corrección o eliminación · Por definir.",
    icon: "mail",
  },
] as const satisfies ReadonlyArray<{ title: string; text: string; icon: IconName }>;

export const PROGRESS_NOTE = {
  title: "Sobre tu progreso",
  text: "Podrás reanudar tu progreso confirmado desde este navegador mientras la sesión esté disponible.",
  icon: "refresh",
} as const;

export const FINAL_NOTICE_NOTE =
  "El aviso definitivo deberá estar disponible antes de registrar información.";

/** "Información completa" (desktop panel 277:761, mobile window 180:1388). */
export const NOTICE_DETAIL = [
  {
    title: "Entidad responsable",
    text: "Identificación de la entidad responsable del piloto · Por completar.",
  },
  {
    title: "Datos que se registran",
    text: "Identificador de sesión, progreso, decisiones, justificaciones, respuestas y resultados de evaluación.",
  },
  {
    title: "Finalidades",
    text: "Ejecutar la experiencia educativa y evaluar el funcionamiento y los resultados del piloto.",
  },
  {
    title: "Plazo de conservación",
    text: "Plazo y condiciones de conservación y eliminación definidos para el piloto · Por completar.",
  },
  {
    title: "Contacto y ejercicio de derechos",
    text: "Canal para solicitar acceso, corrección o eliminación y procedimiento de verificación · Por completar.",
  },
] as const;

/** States of the view: the instructions, or the full notice open on top. */
export const INSTRUCTIONS_STATES = ["overview", "notice"] as const;
export type InstructionsState = (typeof INSTRUCTIONS_STATES)[number];
