import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock } from "@/test/next-navigation";

import { answerSurvey, skipSurvey } from "./actions";
import { summaryContentOf } from "./content";
import { previewSummary } from "./preview";
import type { SurveyData } from "./survey";
import { SummaryView } from "./SummaryView";

vi.mock("next/navigation", () => navigationMock);
vi.mock("./actions", () => ({ answerSurvey: vi.fn(), skipSurvey: vi.fn() }));

const SESSION = "00000000-0000-4000-8000-000000000001";

const SURVEY: SurveyData = {
  sessionId: SESSION,
  note: "Esta encuesta es voluntaria.",
  canSkip: true,
  questions: [{ key: "usefulness", prompt: "¿Qué tan útil te pareció la simulación?", required: true, min: 1, max: 5 }],
};

const RESULTS = summaryContentOf({
  status: "results",
  summary: {
    decisions: [],
    consequences: [
      {
        kind: "event",
        relation_type: "causal",
        node_key: "EV_LEAK",
        title: "Filtración de datos",
        explanation: "",
        causes: [{ node_key: "D1", title: "Qué datos pedir" }],
      },
    ],
    results: [{ type: "transfer", score: 100, correct_count: 1, answered: 1, total: 1 }],
    pretest_score: 60,
    posttest_score: 80,
    difference: 20,
    justifications: { correct_count: 1, total: 1, rubric_version: null },
  },
});

describe("SummaryView", () => {
  beforeEach(() => {
    vi.mocked(answerSurvey).mockReset().mockResolvedValue({ ok: true });
    vi.mocked(skipSurvey).mockReset().mockResolvedValue({ ok: true });
  });

  it("shows the results of the backend and goes back home (Resultados disponibles)", () => {
    render(<SummaryView content={RESULTS} survey={SURVEY} />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("heading", { name: "Tu experiencia" })).toBeInTheDocument();
    expect(desktop.getByText(/Tus evaluaciones están respondidas/)).toBeInTheDocument();
    expect(desktop.getByText("60 / 100")).toBeInTheDocument();
    expect(desktop.getByText("80 / 100")).toBeInTheDocument();
    expect(desktop.getByText("1 de 1 respuestas correctas en las situaciones nuevas.")).toBeInTheDocument();
    expect(desktop.getByText("Filtración de datos")).toBeInTheDocument();
    expect(desktop.getByText("Causado por: Qué datos pedir")).toBeInTheDocument();
    expect(desktop.getByText("Consecuencia causal")).toBeInTheDocument();
    expect(desktop.queryByText(/Ejemplo ilustrativo/)).not.toBeInTheDocument();
    expect(desktop.getByRole("link", { name: "Ver desenlace del caso" })).toHaveAttribute("href", "/case/outcome");
    expect(desktop.getByRole("link", { name: "Volver al inicio" })).toHaveAttribute("href", "/");
    const mobile = layout("mobile");
    expect(mobile.getByText("Cambio observado: +20 puntos porcentuales")).toBeInTheDocument();
    expect(mobile.queryByText("Ejemplo ilustrativo")).not.toBeInTheDocument();
    expect(mobile.getByRole("link", { name: /Consultar mi recorrido/ })).toHaveAttribute("href", "/case/journey");
  });

  it("hides the survey when the backend does not offer it", () => {
    render(<SummaryView content={RESULTS} survey={null} />);
    expect(layout("desktop").queryByText("Encuesta de utilidad · Voluntaria")).not.toBeInTheDocument();
    expect(layout("mobile").queryByText("Encuesta de utilidad")).not.toBeInTheDocument();
  });

  it("skips the voluntary survey and remembers it", async () => {
    render(<SummaryView content={RESULTS} survey={SURVEY} />);
    await userEvent.click(layout("desktop").getByRole("button", { name: "Omitir" }));
    expect(layout("desktop").queryByText("Encuesta de utilidad · Voluntaria")).not.toBeInTheDocument();
    expect(layout("mobile").queryByText("Encuesta de utilidad")).not.toBeInTheDocument();
    expect(skipSurvey).toHaveBeenCalledWith({ sessionId: SESSION });
  });

  it("answers the survey in its window and thanks the participant", async () => {
    render(<SummaryView content={RESULTS} survey={SURVEY} />);
    await userEvent.click(layout("mobile").getByRole("button", { name: /Responder encuesta/ }));
    const dialog = screen.getByRole("dialog", { name: "¿Qué te pareció la experiencia?" });
    await userEvent.click(screen.getByRole("radio", { name: "4 de 5" }));
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));
    await waitFor(() => expect(dialog).not.toBeInTheDocument());
    expect(answerSurvey).toHaveBeenCalledWith({ sessionId: SESSION, answers: { usefulness: 4 } });
    expect(layout("mobile").queryByText("Encuesta de utilidad")).not.toBeInTheDocument();
    expect(layout("mobile").getByText(/Gracias por responder la encuesta/)).toBeInTheDocument();
  });

  it("marks the pending evaluation and continues it (Evaluaciones pendientes)", () => {
    const content = summaryContentOf({
      status: "pending",
      evaluations: [
        { kind: "posttest", submitted: true },
        { kind: "transfer", submitted: true },
        { kind: "causal", submitted: false },
      ],
    });
    render(<SummaryView content={content} />);
    const desktop = layout("desktop");
    expect(desktop.getByText(/Tienes una evaluación pendiente/)).toBeInTheDocument();
    expect(desktop.getByText("Hay una evaluación pendiente")).toBeInTheDocument();
    expect(desktop.getByText("Enviada")).toBeInTheDocument();
    expect(desktop.getAllByText("Sin resultado")).toHaveLength(2);
    expect(desktop.getByRole("link", { name: "Continuar evaluación" })).toHaveAttribute("href", "/causal");
    const mobile = layout("mobile");
    expect(mobile.getByText("↥ Enviada")).toBeInTheDocument();
    expect(mobile.getByText("○ Pendiente")).toBeInTheDocument();
  });

  it("explains why the comparison is not available and marks the preview samples (Comparación pendiente)", () => {
    const { content, survey } = previewSummary("comparison-pending");
    render(<SummaryView content={content} survey={survey} />);
    const desktop = layout("desktop");
    expect(desktop.getByText("Postest · Enviada")).toBeInTheDocument();
    expect(desktop.getByText("Sin resultado")).toBeInTheDocument();
    expect(desktop.getByText(/Ejemplo ilustrativo/)).toBeInTheDocument();
    const mobile = layout("mobile");
    expect(mobile.getByText("Comparación no disponible: falta el resultado del postest.")).toBeInTheDocument();
    expect(mobile.getByText("Ejemplo ilustrativo")).toBeInTheDocument();
  });
});
