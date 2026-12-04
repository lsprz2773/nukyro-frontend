import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { saveAnswer, submitAssessment } from "@/features/assessments/actions";
import type { AssessmentData } from "@/lib/assessment";
import { layout } from "@/test/layout";
import { navigationMock, routerMock } from "@/test/next-navigation";

// The views import next/navigation: they go after the helpers its mock uses.
import { TransferView } from "@/features/transfer/TransferView";

import { PosttestView } from "./PosttestView";

vi.mock("next/navigation", () => navigationMock);
vi.mock("@/features/assessments/actions", () => ({ saveAnswer: vi.fn(), submitAssessment: vi.fn() }));

const SESSION = "00000000-0000-4000-8000-000000000001";

function data(kind: AssessmentData["kind"], overrides: Partial<AssessmentData> = {}): AssessmentData {
  return {
    sessionId: SESSION,
    kind,
    submitted: false,
    questions: [
      {
        key: "q1",
        title: "¿Primera pregunta?",
        short: "¿Primera pregunta?",
        options: [
          { key: "a", text: "Alternativa uno", short: "Alternativa uno" },
          { key: "b", text: "Alternativa dos", short: "Alternativa dos" },
        ],
      },
      {
        key: "q2",
        title: "¿Segunda pregunta?",
        short: "¿Segunda pregunta?",
        options: [
          { key: "a", text: "Sí", short: "Sí" },
          { key: "b", text: "No", short: "No" },
        ],
      },
    ],
    answers: [undefined, undefined],
    ...overrides,
  };
}

describe("final evaluations with the backend", () => {
  const originalMatchMedia = window.matchMedia;
  beforeAll(() => {
    window.matchMedia = ((query: string) => ({
      matches: true,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
  });
  afterAll(() => {
    window.matchMedia = originalMatchMedia;
  });
  beforeEach(() => {
    routerMock.push.mockClear();
    vi.mocked(saveAnswer).mockReset().mockResolvedValue({ ok: true });
    vi.mocked(submitAssessment).mockReset().mockResolvedValue({ ok: true });
  });

  it("saves the postest answers, sends it and goes to the transfer", async () => {
    render(<PosttestView data={data("posttest")} />);
    const desktop = layout("desktop");
    await userEvent.click(desktop.getByRole("radio", { name: /Alternativa dos/ }));
    expect(saveAnswer).toHaveBeenCalledWith({ sessionId: SESSION, kind: "posttest", questionKey: "q1", optionKey: "b" });
    await userEvent.click(desktop.getByRole("button", { name: "Siguiente pregunta" }));
    await userEvent.click(desktop.getByRole("radio", { name: /No/ }));
    await userEvent.click(desktop.getByRole("button", { name: "Finalizar postest" }));
    await waitFor(() => expect(routerMock.push).toHaveBeenCalledWith("/transfer"));
    expect(submitAssessment).toHaveBeenCalledWith({ sessionId: SESSION, kind: "posttest" });
  });

  it("stays and explains when the send fails", async () => {
    vi.mocked(submitAssessment).mockResolvedValue({ ok: false, error: "unavailable" });
    render(<PosttestView data={data("posttest", { answers: ["A", "B"] })} />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("heading", { name: "¿Segunda pregunta?" })).toBeInTheDocument();
    await userEvent.click(desktop.getByRole("button", { name: "Finalizar postest" }));
    expect(await desktop.findByText("No pudimos enviar tu evaluación. Inténtalo de nuevo.")).toBeInTheDocument();
    expect(routerMock.push).not.toHaveBeenCalled();
  });

  it("shows the causal understanding with the postest design and leads to the summary", async () => {
    render(<PosttestView kind="causal" data={data("causal", { answers: ["A", undefined] })} />);
    const desktop = layout("desktop");
    expect(desktop.getByText("COMPRENSIÓN CAUSAL · CASO DE BECAS · PREGUNTA 02")).toBeInTheDocument();
    await userEvent.click(desktop.getByRole("radio", { name: /Sí/ }));
    await userEvent.click(desktop.getByRole("button", { name: "Finalizar evaluación" }));
    await waitFor(() => expect(routerMock.push).toHaveBeenCalledWith("/summary"));
  });

  it("answers the transfer situations with alternatives, sends them and goes to the causal evaluation", async () => {
    render(<TransferView data={data("transfer")} />);
    const desktop = layout("desktop");
    expect(desktop.getByText("SITUACIÓN 1 DE 2")).toBeInTheDocument();
    expect(desktop.queryByRole("textbox")).not.toBeInTheDocument();
    await userEvent.click(desktop.getByRole("radio", { name: /Alternativa uno/ }));
    expect(saveAnswer).toHaveBeenCalledWith({ sessionId: SESSION, kind: "transfer", questionKey: "q1", optionKey: "a" });
    await userEvent.click(desktop.getByRole("button", { name: "Siguiente situación" }));
    await userEvent.click(desktop.getByRole("radio", { name: /Sí/ }));
    await userEvent.click(desktop.getByRole("button", { name: "Finalizar evaluación" }));
    const dialog = screen.getByRole("dialog", { name: "¿Finalizar la evaluación?" });
    expect(within(dialog).getByText("2 de 2 situaciones respondidas")).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Confirmar envío" }));
    await waitFor(() => expect(routerMock.push).toHaveBeenCalledWith("/causal"));
  });
});
