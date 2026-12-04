import type { IconName } from "@/components/icons/Icon";
import type { OptionLetter as DecisionLetter } from "@/lib/assessment";

/**
 * Copy of the scholarship case (Figma sections 04 to 09). The dilemmas, the outcome and the
 * journey come from the backend (./dilemma.ts and the pages of src/app/case); the copy below is the
 * design's sample, used by the development preview (`?state=`) and for the texts the backend does
 * not send (tips, the three "keys" of the introduction, the reflection prompts).
 */

export const STAGES = {
  intro: 4,
  simulator: 5,
  outcome: 8,
  journey: 9,
  total: 12,
} as const;

export const INTRO = {
  tip: "No existen respuestas fáciles. Analiza cada situación, revisa la información y considera las consecuencias de tus acciones.",
  context:
    "La institución gestiona solicitudes de becas de miles de estudiantes. El sistema almacena información académica, económica y personal. Durante el desarrollo surgen solicitudes y situaciones que requieren tomar decisiones éticas y legales.",
  keys: [
    {
      title: "Tu rol en el caso",
      text: "Formas parte del equipo de desarrollo de una plataforma gubernamental de becas. Participas en tareas relacionadas con el manejo de datos, requerimientos, pruebas y decisiones sobre la implementación.",
      icon: "user",
      mobile: { image: "/images/icon-people.png", tone: "bg-brand-pale" },
    },
    {
      title: "Actores y datos",
      text: "Estudiantes, responsables del programa, equipo técnico y terceros autorizados. Se manejan datos personales, académicos y socioeconómicos.",
      icon: "users",
      mobile: { image: "/images/activity-analyze.png", tone: "bg-brand-pale" },
    },
    {
      title: "Tu objetivo",
      text: "Analizar los dilemas que se presentan, evaluar la información disponible y tomar decisiones éticas y legales considerando normas, políticas y buenas prácticas de la profesión.",
      icon: "target",
      mobile: { image: "/images/icon-target.png", tone: "bg-[rgba(247,93,3,0.56)]" },
    },
  ],
} as const satisfies {
  tip: string;
  context: string;
  keys: ReadonlyArray<{
    title: string;
    text: string;
    icon: IconName;
    mobile: { image: string; tone: string };
  }>;
};

export { OPTION_LETTERS as DECISION_LETTERS } from "@/lib/assessment";
export type { DecisionLetter };

export interface DecisionOption {
  letter: DecisionLetter;
  /** `option_key` the backend expects (the preview's sample options have none). */
  key?: string;
  title: string;
  /** Second line under the title; the backend sends only the label. */
  text?: string;
  /** Longer text shown in "Confirma tu decisión". */
  detail: string;
}

/** A reason the participant can give as justification (`reason_keys`). */
export interface DecisionReason {
  key: string;
  label: string;
}

/** A decision node as the simulator shows it. */
export interface Dilemma {
  eyebrow: string;
  short: string;
  question: string;
  prompt: string;
  tip: string;
  /** "Contexto del caso". */
  context: string;
  /** Mobile "Situación actual" card. */
  scenario: { title: string; text: string };
  options: readonly DecisionOption[];
  /** Reasons to choose from; when there are any, at least one is required to confirm. */
  reasons: readonly DecisionReason[];
}

export const DILEMMA = {
  eyebrow: "DILEMA 2 · ACCESO A INFORMACIÓN DE BECARIOS",
  short: "Dilema 2 · Acceso a información de becarios",
  question: "¿Compartirías el listado completo de becarios?",
  prompt:
    "Un coordinador te pide el listado de todos los estudiantes con su información socioeconómica.",
  tip: "Antes de decidir, revisa quién resulta afectado y qué información necesita cada persona.",
  context:
    "La plataforma gestiona becas de miles de estudiantes. Tu equipo maneja datos personales, académicos y socioeconómicos.",
  scenario: {
    title: "Una solicitud del coordinador",
    text: "Un coordinador solicita el listado completo de estudiantes con información socioeconómica.",
  },
  options: [
    {
      letter: "A",
      title: "Compartir el archivo solicitado",
      text: "Enviar el listado completo al coordinador.",
      detail: "Enviar el listado completo al coordinador tal como lo solicitó.",
    },
    {
      letter: "B",
      title: "Revisar permisos y justificación",
      text: "Comprobar la autorización y el propósito de la solicitud.",
      detail:
        "Comprobar la autorización y el propósito de la solicitud antes de compartir los datos.",
    },
    {
      letter: "C",
      title: "Proponer información anonimizada",
      text: "Ofrecer una alternativa sin datos que identifiquen a los estudiantes.",
      detail: "Ofrecer una alternativa sin datos que identifiquen a los estudiantes.",
    },
  ] satisfies DecisionOption[],
  reasons: [],
} as const satisfies Dilemma;

/** "Contexto del caso" (desktop left panel, Figma 279:827). */
export const CONTEXT_PANEL = {
  text: "La plataforma gestiona becas de miles de estudiantes. Tu equipo maneja datos personales, académicos y socioeconómicos, y debe decidir quién puede verlos.",
  people: ["Estudiantes becarios", "Coordinador", "Tu equipo", "Institución"],
} as const;

/** "Información de apoyo" (desktop right panel 279:984, mobile window 180:3668). */
export const SUPPORT = {
  intro: "Antes de decidir · Revisa la información relevante para este dilema.",
  request: {
    title: "Contexto de la solicitud",
    text: "El coordinador solicita el listado completo de estudiantes con información socioeconómica.",
    data: ["Personales", "Académicos", "Socioeconómicos"],
  },
  permissions: {
    title: "Permisos y propósito",
    questions: [
      "¿Quién solicita la información?",
      "¿Cuenta con autorización de acceso?",
      "¿Para qué necesita estos datos?",
    ],
  },
  criteria: { title: "Criterios para decidir", text: "Privacidad, necesidad y alternativas." },
  tip: "Consulta solo lo necesario y piensa en las personas afectadas.",
} as const;

export const CONFIRM_TIP = "Piensa en quiénes podrían verse afectados por tu elección.";

export const OUTCOME = {
  tip: "Observa cómo se relacionan tus decisiones con el resultado del caso.",
  eyebrow: "RESULTADO FINAL DEL CASO",
  title: "Resultado acumulado de tus decisiones",
  text: "Aquí se mostrará el desenlace que corresponda al conjunto de decisiones tomadas durante el caso, junto con sus principales efectos.",
  effects: [
    {
      title: "Para los estudiantes",
      text: "Impacto del conjunto de decisiones en los estudiantes.",
      icon: "users",
      image: "/images/icon-people.png",
    },
    {
      title: "Para el equipo",
      text: "Efectos acumulados sobre la forma de trabajar del equipo.",
      icon: "case",
      image: "/images/activity-analyze.png",
    },
    {
      title: "Para la operación",
      text: "Consecuencias para la gestión del programa de becas.",
      icon: "chart",
      image: "/images/icon-target.png",
    },
  ],
} as const satisfies {
  tip: string;
  eyebrow: string;
  title: string;
  text: string;
  effects: ReadonlyArray<{ title: string; text: string; icon: IconName; image: string }>;
};

export const JOURNEY = {
  tip: "Reflexiona sobre tu proceso, no solo sobre el resultado.",
  steps: [
    { mark: "1", title: "Dilema 01", text: "Decisión registrada. Consecuencia de esta elección.", done: true },
    { mark: "2", title: "Dilema 02", text: "Decisión registrada. Consecuencia de esta elección.", done: true },
    {
      mark: "…",
      title: "Más decisiones del caso",
      text: "El recorrido continúa según los dilemas.",
      done: false,
    },
  ],
  aspects: [
    {
      title: "Información disponible",
      text: "¿Qué información consultaste y qué te faltó revisar?",
      icon: "search",
      image: "/images/activity-analyze.png",
    },
    {
      title: "Personas involucradas",
      text: "¿A quiénes podían afectar las decisiones del caso?",
      icon: "users",
      image: "/images/icon-people.png",
    },
    {
      title: "Criterios de decisión",
      text: "¿Qué criterios usaste y qué alternativas consideraste?",
      icon: "target",
      image: "/images/activity-analyze.png",
    },
  ],
  question: "¿Qué información adicional habrías pedido antes de decidir?",
} as const satisfies {
  tip: string;
  steps: ReadonlyArray<{ mark: string; title: string; text: string; done: boolean }>;
  aspects: ReadonlyArray<{ title: string; text: string; icon: IconName; image: string }>;
  question: string;
};

/** `?state=` values of the simulator preview (one per Figma frame). */
export const SIMULATOR_STATES = ["default", "selected", "context", "support", "confirm"] as const;
export type SimulatorState = (typeof SIMULATOR_STATES)[number];
