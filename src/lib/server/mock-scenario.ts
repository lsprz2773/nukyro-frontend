/**
 * Sample scenario of the simulated backend (`MOCK_BACKEND=true`). It follows the shape of the
 * backend's DEMO-BECAS (an `intro` node, then decisions, events and an outcome), with its own
 * short sample texts. The engine that moves through it lives in ./mock-backend.ts.
 */

import type { NodeType } from "./contracts";

export interface MockNode {
  key: string;
  type: NodeType;
  title: string;
  body: string;
}

export const MOCK_SCENARIO = {
  key: "DEMO-BECAS",
  title: "Sistema de asignación de becas",
  version_number: 1,
  introduction:
    "Tu equipo desarrolla la plataforma con la que un instituto asignará becas. Tomarás decisiones desde los requerimientos hasta la respuesta a un incidente.",
} as const;

export const MOCK_NODES: Record<string, MockNode> = {
  intro: {
    key: "intro",
    type: "intro",
    title: "La plataforma de becas",
    body: "El instituto abrirá una convocatoria en pocas semanas y tu equipo debe entregar la plataforma de solicitudes.",
  },
};

export const MOCK_INTRO_NODE = MOCK_NODES.intro;
