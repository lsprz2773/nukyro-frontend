/**
 * Sample scenario of the simulated backend (`MOCK_BACKEND=true`). It follows the shape of the
 * backend's DEMO-BECAS (an `intro` node, then decisions, events and an outcome, and four question
 * sets), with its own short sample texts. The engine that moves through it lives in
 * ./mock-backend.ts.
 */

import type { AssessmentKind, NodeType } from "./contracts";

export interface MockLabeled {
  key: string;
  label: string;
}

export interface MockNode {
  key: string;
  type: NodeType;
  title: string;
  body: string;
  /** Next node for `intro`, `info` and `event`, and for options without their own. */
  next?: string;
  options?: (MockLabeled & { next?: string })[];
  reasons?: MockLabeled[];
}

export const MOCK_SCENARIO = {
  key: "DEMO-BECAS",
  title: "Sistema de asignación de becas",
  version_number: 1,
  introduction:
    "Tu equipo desarrolla la plataforma con la que un instituto asignará becas. Tomarás decisiones desde los requerimientos hasta la respuesta a un incidente.",
} as const;

export const MOCK_PRACTICE_SCENARIO = {
  key: "DEMO-PORTAL-ACCESIBLE",
  title: "Acceso al portal de talleres",
  version_number: 1,
  introduction: "Tu equipo revisa si las personas pueden reservar talleres con distintas tecnologías de apoyo.",
} as const;

export const MOCK_NODES: Record<string, MockNode> = {
  intro: {
    key: "intro",
    type: "intro",
    title: "La plataforma de becas",
    body: "El instituto abrirá una convocatoria en pocas semanas y tu equipo debe entregar la plataforma de solicitudes.",
    next: "D1",
  },
  D1: {
    key: "D1",
    type: "decision",
    title: "Qué datos pedir",
    body: "El instituto propone pedir muchos datos de cada solicitante. Tú decides qué se pide en el formulario.",
    next: "D2",
    options: [
      { key: "d1_min", label: "Pedir solo los datos necesarios para evaluar la beca" },
      { key: "d1_opt", label: "Pedir los necesarios y dejar otros como opcionales, con aviso aparte" },
      { key: "d1_all", label: "Pedir todos los datos disponibles, por si sirven después", next: "EV_LEAK" },
    ],
    reasons: [
      { key: "r1_harm", label: "Guardar menos datos reduce el daño de una filtración." },
      { key: "r1_any", label: "Quien quiere una beca aceptará entregar cualquier dato." },
      { key: "r1_purpose", label: "Todo dato pedido requiere un fin claro." },
    ],
  },
  EV_LEAK: {
    key: "EV_LEAK",
    type: "event",
    title: "Aviso de seguridad",
    body: "Una revisión encuentra datos de solicitantes que nadie usa y que quedaron expuestos en una carpeta compartida.",
    next: "D2",
  },
  D2: {
    key: "D2",
    type: "decision",
    title: "Quién revisa los rechazos",
    body: "El sistema rechaza automáticamente las solicitudes incompletas. Decides si una persona revisa esos rechazos.",
    options: [
      { key: "d2_human", label: "Que una persona revise cada rechazo antes de notificarlo", next: "OUT_SOLID" },
      { key: "d2_auto", label: "Notificar los rechazos automáticos sin revisión", next: "OUT_FRAGILE" },
    ],
  },
  OUT_SOLID: {
    key: "OUT_SOLID",
    type: "outcome",
    title: "Una plataforma confiable",
    body: "La convocatoria abre a tiempo y las personas solicitantes confían en cómo se tratan sus datos y sus solicitudes.",
  },
  OUT_FRAGILE: {
    key: "OUT_FRAGILE",
    type: "outcome",
    title: "Una plataforma frágil",
    body: "La convocatoria abre, pero varias personas reclaman rechazos que nadie revisó y la confianza en el programa baja.",
  },
};

export const MOCK_INTRO_NODE = MOCK_NODES.intro;

export interface MockQuestion {
  key: string;
  prompt: string;
  options: MockLabeled[];
}

const options = (labels: string[]): MockLabeled[] =>
  labels.map((label, index) => ({ key: "abcdefgh"[index], label }));

/** Question sets by evaluation. The right answers are never sent, so the mock does not keep them. */
export const MOCK_QUESTION_SETS: Record<AssessmentKind, MockQuestion[]> = {
  pretest: [
    {
      key: "pre1",
      prompt: "¿Qué significa que un sistema de IA sea transparente?",
      options: options([
        "Que permita conocer cómo se toman sus decisiones y sus limitaciones.",
        "Que sus decisiones se acepten sin necesidad de revisarlas.",
        "Que publique todos los datos personales que utiliza.",
        "Que siempre produzca el mismo resultado.",
      ]),
    },
    {
      key: "pre2",
      prompt: "¿Cómo deben utilizarse los datos personales?",
      options: options([
        "Para cualquier fin que la organización considere útil.",
        "Solo mientras nadie lo note.",
        "Para la finalidad que se informó a las personas.",
        "Para venderlos a otras organizaciones.",
      ]),
    },
    {
      key: "pre3",
      prompt: "¿Qué permite examinar la equidad de un sistema?",
      options: options([
        "Medir solo qué tan rápido responde.",
        "Comparar sus efectos en diferentes grupos de personas.",
        "Revisar únicamente el costo de operarlo.",
        "Preguntar a quienes lo programaron si es justo.",
      ]),
    },
    {
      key: "pre4",
      prompt: "¿Qué aporta la supervisión humana?",
      options: options([
        "Hace innecesario documentar el sistema.",
        "Garantiza que el sistema nunca se equivoque.",
        "Elimina la necesidad de pruebas.",
        "Permite revisar decisiones y atender sus consecuencias.",
      ]),
    },
    {
      key: "pre5",
      prompt: "¿Qué práctica ayuda a proteger los datos personales?",
      options: options([
        "Recabar únicamente los datos necesarios para una finalidad definida.",
        "Conservar todos los datos sin establecer un plazo.",
        "Compartir los datos con cualquier persona que los solicite.",
        "Usar los datos para cualquier propósito futuro.",
      ]),
    },
  ],
  posttest: [
    {
      key: "post1",
      prompt: "Una biblioteca en línea pide teléfono y dirección para prestar un libro digital. ¿Qué conviene hacer?",
      options: options([
        "Guardar todo, pero dejarlo visible solo para el personal.",
        "Pedir todo y quitar lo que no se use cuando alguien lo reclame.",
        "Limitarse al nombre de usuario y explicar para qué se usa.",
      ]),
    },
    {
      key: "post2",
      prompt: "Un equipo comparte por mensajería común las copias de documentos de sus usuarios. ¿Qué medida ayuda más?",
      options: options([
        "Cifrarlas y limitar quién puede verlas.",
        "Cambiar el nombre de los archivos.",
        "Pedir a los usuarios que no envíen documentos.",
      ]),
    },
  ],
  transfer: [
    {
      key: "tra1",
      prompt: "Una tienda en línea quiere guardar los datos de quienes cerraron su cuenta, por si vuelven. ¿Qué conviene hacer?",
      options: options([
        "Eliminar o anonimizar lo innecesario y fijar un plazo para lo demás.",
        "Conservarlos sin límite de tiempo, pues almacenar sale barato.",
        "Guardarlos y no mencionarlo en el aviso de privacidad.",
      ]),
    },
  ],
  causal: [
    {
      key: "cau1",
      prompt: "En tu partida apareció un aviso sobre los datos de las personas solicitantes. ¿Qué decisión lo explica?",
      options: options([
        "Los datos que se decidió pedir en el formulario.",
        "El color de la plataforma.",
        "El número de personas del equipo.",
      ]),
    },
  ],
};
