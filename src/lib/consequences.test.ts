import { describe, expect, it } from "vitest";

import type { SummaryResponse } from "@/lib/server/contracts";

import { consequenceOf, decisionDetailOf, referenceOf, relationOf } from "./consequences";

type Reference = SummaryResponse["decisions"][number]["references"][number];
type Consequence = SummaryResponse["consequences"][number];

function reference(overrides: Partial<Reference> = {}): Reference {
  return {
    category: "ethical",
    title: "Código de ética ACM",
    source: "ACM",
    url: null,
    section: null,
    version_label: null,
    is_law: false,
    jurisdiction: null,
    scope_note: null,
    valid_from: null,
    ...overrides,
  };
}

function consequence(overrides: Partial<Consequence> = {}): Consequence {
  return {
    kind: "event",
    relation_type: "causal",
    node_key: "EV",
    title: "Filtración",
    explanation: "Se filtraron datos.",
    causes: [{ node_key: "D1", title: "Qué datos pedir" }],
    ...overrides,
  };
}

describe("consequences: causal or risk (RF-041)", () => {
  it("labels a causal consequence as caused by the decisions", () => {
    expect(consequenceOf(consequence())).toMatchObject({
      relation: { label: "Consecuencia causal" },
      causes: "Causado por: Qué datos pedir",
    });
  });

  it("labels a risk as more likely, never as caused", () => {
    const item = consequenceOf(consequence({ relation_type: "risk" }));
    expect(item.relation.label).toBe("Riesgo");
    expect(item.relation.note).toMatch(/no era seguro/);
    expect(item.causes).toBe("Más probable por: Qué datos pedir");
  });

  it("claims no causality for an unknown relation or without causes", () => {
    expect(relationOf("other").label).toBe("Relación con tus decisiones");
    expect(consequenceOf(consequence({ relation_type: "other" })).causes).toBe("Relacionada con: Qué datos pedir");
    expect(consequenceOf(consequence({ causes: [] })).causes).toBeNull();
  });
});

describe("references (RF-044..048)", () => {
  it("shows an ethical code with its category and no jurisdiction: it is not law", () => {
    expect(referenceOf(reference())).toEqual({
      category: "Ética",
      title: "Código de ética ACM",
      meta: "ACM",
      scope: null,
      url: null,
    });
  });

  it("limits a law to its jurisdiction and shows section, version and validity", () => {
    const line = referenceOf(
      reference({
        category: "legal",
        title: "LFPDPPP",
        source: "DOF",
        section: "Art. 13",
        version_label: "2025",
        valid_from: "2025-03-21",
        is_law: true,
        jurisdiction: "México",
        scope_note: "Aplica solo en México",
        url: "https://example.org/ley.pdf",
      }),
    );
    expect(line).toEqual({
      category: "Legal",
      title: "LFPDPPP",
      meta: "DOF · Sección: Art. 13 · Versión: 2025 · Vigente desde el 21 de marzo de 2025",
      scope: "Aplica solo en México",
      url: "https://example.org/ley.pdf",
    });
  });

  it("never presents a law as universal, even without a jurisdiction", () => {
    expect(referenceOf(reference({ category: "legal", is_law: true })).scope).toMatch(/no es una regla universal/);
  });

  it("drops links that are not http(s)", () => {
    expect(referenceOf(reference({ url: "javascript:alert(1)" })).url).toBeNull();
    expect(referenceOf(reference({ url: "no es una url" })).url).toBeNull();
  });
});

describe("decision detail", () => {
  it("labels the feedback with its category and scope", () => {
    const detail = decisionDetailOf({
      node_key: "D1",
      title: "Qué datos pedir",
      option_key: "a",
      option_label: "A",
      reasons: [{ key: "r", label: "Menos datos, menos daño." }],
      feedback: [
        { category: "professional", scope: "decision", body: "Uno." },
        { category: "normative", scope: "option", body: "Dos." },
      ],
      references: [reference()],
    });
    expect(detail.reasons).toEqual(["Menos datos, menos daño."]);
    expect(detail.feedback).toEqual([
      { label: "Profesional · Sobre esta decisión", body: "Uno." },
      { label: "Normativa · Sobre la opción que elegiste", body: "Dos." },
    ]);
    expect(detail.references).toHaveLength(1);
  });
});
