import type { PretestScreen } from "./content";

/** Nukyo's tip per screen (desktop bubble and mobile "Consejo de Nukyo"). */
export const TIPS: Record<PretestScreen, string> = {
  question: "Lee con calma y responde según tu propio criterio.",
  review: "Lee con calma y responde según tu propio criterio.",
  sending: "Espera a que termine el envío antes de continuar.",
  error: "Revisa el aviso y vuelve a intentarlo cuando estés listo.",
  sent: "Continúa para conocer el caso y tomar tus decisiones.",
};

export const NO_HINTS =
  "Sin pistas sobre las respuestas: no se mostrarán respuestas correctas durante esta evaluación. Al terminar podrás revisar y corregir tus respuestas antes del envío definitivo.";

/** Mobile "Envío · Aclaración breve" card per screen. */
export const MOBILE_NOTE: Record<PretestScreen, { title: string; text: string }> = {
  question: {
    title: "Antes de enviar",
    text: "Al terminar podrás revisar y corregir tus respuestas antes del envío definitivo.",
  },
  review: {
    title: "Antes de enviar",
    text: "Al terminar podrás revisar y corregir tus respuestas antes del envío definitivo.",
  },
  sending: {
    title: "Espera la confirmación",
    text: "Cuando termine el envío podrás continuar con el caso.",
  },
  error: {
    title: "Reintento de envío",
    text: "Si el problema continúa, podrás volver a revisar tus respuestas.",
  },
  sent: {
    title: "Listo para el caso",
    text: "La evaluación inicial ya está registrada en esta sesión.",
  },
};

/** Mobile status card ("Pretest · Envío …"). */
export const MOBILE_STATUS: Record<
  "sending" | "error" | "sent",
  { eyebrow: string; title: string; subtitle: string; summary: { title: string; text: string } }
> = {
  sending: {
    eyebrow: "Envío en curso",
    title: "Estamos enviando tu evaluación",
    subtitle: "Espera la confirmación antes de continuar.",
    summary: {
      title: "Confirmación pendiente",
      text: "Estamos esperando la confirmación del envío. Mantén esta página abierta.",
    },
  },
  error: {
    eyebrow: "Envío sin confirmar",
    title: "No pudimos confirmar el envío",
    subtitle: "Reintenta el envío para comprobar su estado y continuar.",
    summary: {
      title: "Puedes volver a intentarlo",
      text: "Si el envío ya se completó, al reintentar podrás continuar desde la confirmación.",
    },
  },
  sent: {
    eyebrow: "Envío confirmado",
    title: "Evaluación inicial enviada",
    subtitle: "Tus respuestas y el resultado quedaron asociados a esta sesión.",
    summary: {
      title: "Siguiente paso",
      text: "Ahora puedes conocer el contexto del caso de becas. Las respuestas correctas no se muestran en esta etapa.",
    },
  },
};
