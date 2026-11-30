import type { SummaryResponse } from "@/lib/server/contracts";
import { MOCK_SURVEY_NOTE, MOCK_SURVEY_QUESTIONS } from "@/lib/server/mock-survey";

import { summaryContentOf, type SummaryContent, type SummaryState } from "./content";
import type { SurveyData } from "./survey";

/**
 * Development preview of the summary (`?state=`, only with `NUKYRO_PREVIEW_ENABLED=true`): the
 * same builder as the real summary, fed with the illustrative values of Figma and marked as
 * "Ejemplo ilustrativo". Only the page imports it.
 */

const SAMPLE_SUMMARY: SummaryResponse = {
  decisions: [
    {
      node_key: "D1",
      title: "Qué datos pedir",
      option_key: "d1_min",
      option_label: "Pedir solo los datos necesarios",
      reasons: [{ key: "r_min", label: "Menos datos, menos daño si se filtran." }],
      feedback: [{ category: "ethical", scope: "decision", body: "Ejemplo ilustrativo de retroalimentación." }],
      references: [
        {
          category: "legal",
          title: "Ley de ejemplo de protección de datos",
          source: "Ejemplo ilustrativo",
          url: null,
          section: "Art. 6",
          version_label: null,
          is_law: true,
          jurisdiction: "México",
          scope_note: "Aplica solo en México",
          valid_from: "2025-03-21",
        },
      ],
    },
    {
      node_key: "D2",
      title: "Quién revisa los rechazos",
      option_key: "d2_human",
      option_label: "Que una persona revise cada rechazo",
      reasons: [],
      feedback: [],
      references: [],
    },
  ],
  consequences: [
    {
      kind: "event",
      relation_type: "causal",
      node_key: "EV_SAMPLE",
      title: "Solicitudes revisadas a tiempo",
      explanation: "Ejemplo ilustrativo.",
      causes: [{ node_key: "D2", title: "Quién revisa los rechazos" }],
    },
    {
      kind: "event",
      relation_type: "risk",
      node_key: "EV_RISK",
      title: "Posible queja de una persona rechazada",
      explanation: "Ejemplo ilustrativo.",
      causes: [{ node_key: "D1", title: "Qué datos pedir" }],
    },
  ],
  results: [
    { type: "pretest", score: 50, correct_count: 5, answered: 10, total: 10 },
    { type: "posttest", score: 70, correct_count: 7, answered: 10, total: 10 },
    { type: "transfer", score: 80, correct_count: 4, answered: 5, total: 5 },
    { type: "causal", score: 100, correct_count: 2, answered: 2, total: 2 },
  ],
  pretest_score: 50,
  posttest_score: 70,
  difference: 20,
  justifications: { correct_count: 2, total: 2, rubric_version: null },
};

/** The usefulness survey as the backend offers it; nothing is sent from the preview. */
const SAMPLE_SURVEY: SurveyData = {
  sessionId: null,
  note: MOCK_SURVEY_NOTE,
  canSkip: true,
  questions: MOCK_SURVEY_QUESTIONS,
};

function sampleContent(state: SummaryState): SummaryContent {
  switch (state) {
    case "pending":
      return summaryContentOf({
        status: "pending",
        evaluations: [
          { kind: "posttest", submitted: true },
          { kind: "transfer", submitted: true },
          { kind: "causal", submitted: false },
        ],
      });
    case "comparison-pending":
      return summaryContentOf({
        status: "results",
        summary: { ...SAMPLE_SUMMARY, posttest_score: null, difference: null },
      });
    default:
      return summaryContentOf({ status: "results", summary: SAMPLE_SUMMARY });
  }
}

/** Content and survey of a preview state. The survey only shows with the results available. */
export function previewSummary(state: SummaryState): { content: SummaryContent; survey: SurveyData | null } {
  return {
    content: { ...sampleContent(state), illustrative: true },
    survey: state === "available" ? SAMPLE_SURVEY : null,
  };
}
