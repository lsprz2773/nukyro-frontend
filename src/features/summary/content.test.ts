import { describe, expect, it } from "vitest";

import type { SummaryResponse } from "@/lib/server/contracts";

import { formatChange, formatScore, summaryContentOf } from "./content";
import { previewSummary } from "./preview";

function summary(overrides: Partial<SummaryResponse> = {}): SummaryResponse {
  return {
    decisions: [
      { node_key: "D1", title: "Qué datos pedir", option_key: "a", option_label: "A", reasons: [], feedback: [], references: [] },
      { node_key: "D2", title: "Quién revisa", option_key: "b", option_label: "B", reasons: [], feedback: [], references: [] },
    ],
    consequences: [
      {
        kind: "event",
        relation_type: "causal",
        node_key: "EV_LEAK",
        title: "Filtración de datos",
        explanation: "Se filtraron datos.",
        causes: [
          { node_key: "D1", title: "Qué datos pedir" },
          { node_key: "D2", title: "Quién revisa" },
        ],
      },
    ],
    results: [
      { type: "pretest", score: 60, correct_count: 3, answered: 5, total: 5 },
      { type: "posttest", score: 80, correct_count: 4, answered: 5, total: 5 },
      { type: "transfer", score: 75, correct_count: 3, answered: 4, total: 4 },
      { type: "causal", score: 50, correct_count: 1, answered: 2, total: 2 },
    ],
    pretest_score: 60,
    posttest_score: 80,
    difference: 20,
    justifications: { correct_count: 1, total: 2, rubric_version: null },
    ...overrides,
  };
}

describe("summary content from the backend", () => {
  it("shows the real scores, results, decisions and consequences", () => {
    const content = summaryContentOf({ status: "results", summary: summary() });
    expect(content.state).toBe("available");
    expect(content.illustrative).toBe(false);
    expect(content.pretest).toEqual({ label: "Pretest · Resultado disponible", value: "60 / 100" });
    expect(content.posttest.value).toBe("80 / 100");
    expect(content.change).toBe("Cambio observado: +20 puntos porcentuales");
    expect(content.transfer.text).toBe("3 de 4 respuestas correctas en las situaciones nuevas.");
    expect(content.causal.text).toMatch(/^1 de 2 respuestas correctas/);
    expect(content.decisions).toEqual({
      text: "2 decisiones tomadas · 1 consecuencia",
      justifications: "Justificaciones adecuadas: 1 de 2",
      consequences: [
        {
          title: "Filtración de datos",
          explanation: "Se filtraron datos.",
          relation: expect.objectContaining({ label: "Consecuencia causal" }),
          causes: "Causado por: Qué datos pedir, Quién revisa",
        },
      ],
      more: null,
    });
    expect(content.action).toEqual({ label: "Volver al inicio", href: "/", icon: "home" });
    expect(content.nukyo).toBe("wink");
  });

  it("gives the sign of a negative or null change, and decimals as the backend sends them", () => {
    expect(summaryContentOf({ status: "results", summary: summary({ posttest_score: 40, difference: -20 }) }).change).toBe(
      "Cambio observado: −20 puntos porcentuales",
    );
    expect(formatChange(0)).toBe("Cambio observado: 0 puntos porcentuales");
    expect(formatChange(1)).toBe("Cambio observado: +1 punto porcentual");
    expect(formatScore(66.67)).toBe("66.67 / 100");
  });

  it("waits for the comparison when a score is missing", () => {
    const content = summaryContentOf({ status: "results", summary: summary({ posttest_score: null, difference: null }) });
    expect(content.state).toBe("comparison-pending");
    expect(content.posttest).toEqual({ label: "Postest · Enviada", value: "Sin resultado" });
    expect(content.pretest.value).toBe("60 / 100");
    expect(content.change).toBe("Comparación no disponible: falta el resultado del postest.");
    const both = summaryContentOf({
      status: "results",
      summary: summary({ pretest_score: null, posttest_score: null, difference: null }),
    });
    expect(both.change).toBe("Comparación no disponible: faltan los resultados del pretest y del postest.");
  });

  it("says when the session has no transfer, causal questions, justifications or consequences", () => {
    const content = summaryContentOf({
      status: "results",
      summary: summary({
        results: [],
        consequences: [],
        decisions: [],
        justifications: { correct_count: 0, total: 0, rubric_version: null },
      }),
    });
    expect(content.transfer.badge.text).toBe("No aplica");
    expect(content.causal.badge.text).toBe("No aplica");
    expect(content.decisions).toEqual({
      text: "0 decisiones tomadas · 0 consecuencias",
      justifications: null,
      consequences: [],
      more: null,
    });
  });

  it("lists a few consequences and points to the journey for the rest", () => {
    const consequence = summary().consequences[0];
    const many = [1, 2, 3, 4, 5].map((n) => ({ ...consequence, title: `Consecuencia ${n}`, causes: [] }));
    const { decisions } = summaryContentOf({ status: "results", summary: summary({ consequences: many }) });
    expect(decisions.consequences).toHaveLength(3);
    expect(decisions.consequences[0]).toMatchObject({ title: "Consecuencia 1", causes: null });
    expect(decisions.more).toBe("Y 2 consecuencias más en tu recorrido.");
  });

  it("shows which final evaluation is pending and continues with the first one", () => {
    const content = summaryContentOf({
      status: "pending",
      evaluations: [
        { kind: "posttest", submitted: true },
        { kind: "transfer", submitted: false },
        { kind: "causal", submitted: false },
      ],
    });
    expect(content.state).toBe("pending");
    expect(content.notice.text).toMatch(/^Tienes 2 evaluaciones pendientes\./);
    expect(content.pretest.value).toBe("Sin resultado");
    expect(content.posttest).toEqual({ label: "Postest · Enviada", value: "Sin resultado" });
    expect(content.transfer.badge.text).toBe("Pendiente");
    expect(content.causal.mobile).toBe("○ Pendiente");
    expect(content.decisions.consequences).toEqual([]);
    expect(content.action).toEqual({ label: "Continuar evaluación", href: "/transfer", icon: "arrow-right" });
    expect(content.nukyo).toBe("exclaim");
  });

  it("leaves out an evaluation the scenario does not include", () => {
    const content = summaryContentOf({
      status: "pending",
      evaluations: [
        { kind: "posttest", submitted: true },
        { kind: "causal", submitted: false },
      ],
    });
    expect(content.notice.text).toMatch(/^Tienes una evaluación pendiente\./);
    expect(content.transfer.badge.text).toBe("No aplica");
    expect(content.causal.badge.text).toBe("Pendiente");
    expect(content.action.href).toBe("/causal");
  });

  it("marks the preview samples as illustrative", () => {
    const available = previewSummary("available");
    expect(available.content.illustrative).toBe(true);
    expect(available.content.pretest.value).toBe("50 / 100");
    expect(available.survey?.sessionId).toBeNull();
    expect(previewSummary("pending").content.action.href).toBe("/causal");
    expect(previewSummary("pending").survey).toBeNull();
    expect(previewSummary("comparison-pending").content.posttest.value).toBe("Sin resultado");
  });
});
