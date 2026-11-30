import { render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { saveAnswer, submitAssessment } from "@/features/assessments/actions";
import type { AssessmentData } from "@/lib/assessment";
import { layout } from "@/test/layout";
import { navigationMock } from "@/test/next-navigation";

import { PretestView } from "./PretestView";

vi.mock("next/navigation", () => navigationMock);
vi.mock("@/features/assessments/actions", () => ({ saveAnswer: vi.fn(), submitAssessment: vi.fn() }));

const SESSION = "00000000-0000-4000-8000-000000000001";

function data(overrides: Partial<AssessmentData> = {}): AssessmentData {
  return {
    sessionId: SESSION,
    kind: "pretest",
    submitted: false,
    questions: [
      {
        key: "q1",
        title: "¿Qué conviene pedir?",
        short: "¿Qué conviene pedir?",
        options: [
          { key: "a", text: "Todo", short: "Todo" },
          { key: "b", text: "Solo lo necesario", short: "Solo lo necesario" },
          { key: "c", text: "Nada", short: "Nada" },
        ],
      },
      {
        key: "q2",
        title: "¿Quién revisa?",
        short: "¿Quién revisa?",
        options: [
          { key: "a", text: "Nadie", short: "Nadie" },
          { key: "b", text: "Una persona", short: "Una persona" },
        ],
      },
    ],
    answers: [undefined, undefined],
    ...overrides,
  };
}

describe("PretestView with the backend", () => {
  beforeEach(() => {
    vi.mocked(saveAnswer).mockReset().mockResolvedValue({ ok: true });
    vi.mocked(submitAssessment).mockReset().mockResolvedValue({ ok: true });
  });

  it("shows the backend's questions, with as many options as it sends and no sample badge", () => {
    render(<PretestView data={data()} />);
    const desktop = layout("desktop");
    expect(desktop.getByText("ANTES DE CONOCER EL CASO · PREGUNTA 1 DE 2")).toBeInTheDocument();
    expect(desktop.getAllByRole("radio")).toHaveLength(3);
    expect(layout("mobile").queryByText("Contenido ilustrativo")).not.toBeInTheDocument();
  });

  it("saves each answer as soon as it is chosen", async () => {
    render(<PretestView data={data()} />);
    await userEvent.click(layout("desktop").getByRole("radio", { name: /Solo lo necesario/ }));
    expect(saveAnswer).toHaveBeenCalledWith({ sessionId: SESSION, kind: "pretest", questionKey: "q1", optionKey: "b" });
  });

  it("undoes an answer the backend did not save and says so", async () => {
    vi.mocked(saveAnswer).mockResolvedValue({ ok: false, error: "unavailable" });
    render(<PretestView data={data()} />);
    const desktop = layout("desktop");
    await userEvent.click(desktop.getByRole("radio", { name: /Solo lo necesario/ }));
    expect(await desktop.findByText("No pudimos guardar tu respuesta. Elígela de nuevo.")).toBeInTheDocument();
    expect(desktop.getByRole("radio", { name: /Solo lo necesario/ })).not.toBeChecked();
  });

  it("resumes at the first unanswered question", () => {
    render(<PretestView data={data({ answers: ["B", undefined] })} />);
    expect(layout("desktop").getByRole("heading", { name: "¿Quién revisa?" })).toBeInTheDocument();
  });

  it("sends the evaluation once every answer is saved", async () => {
    render(<PretestView data={data({ answers: ["B", "A"] })} />);
    const desktop = layout("desktop");
    await userEvent.click(desktop.getByRole("button", { name: "Revisar respuestas" }));
    expect(desktop.getByText("2 de 2 respondidas")).toBeInTheDocument();
    await userEvent.click(desktop.getByRole("button", { name: "Enviar evaluación" }));
    expect(await desktop.findByRole("heading", { name: "Evaluación inicial enviada" })).toBeInTheDocument();
    expect(submitAssessment).toHaveBeenCalledWith({ sessionId: SESSION, kind: "pretest" });
  });

  it("shows the send error when the backend refuses it", async () => {
    vi.mocked(submitAssessment).mockResolvedValue({ ok: false, error: "unavailable" });
    render(<PretestView data={data({ answers: ["B", "A"] })} />);
    const desktop = layout("desktop");
    await userEvent.click(desktop.getByRole("button", { name: "Revisar respuestas" }));
    await userEvent.click(desktop.getByRole("button", { name: "Enviar evaluación" }));
    await waitFor(() => expect(desktop.getByRole("button", { name: "Reintentar envío" })).toBeInTheDocument());
  });

  it("opens on the confirmation when the pretest was already sent", () => {
    render(<PretestView data={data({ submitted: true, answers: ["B", "A"] })} />);
    expect(layout("desktop").getByRole("heading", { name: "Evaluación inicial enviada" })).toBeInTheDocument();
  });
});
