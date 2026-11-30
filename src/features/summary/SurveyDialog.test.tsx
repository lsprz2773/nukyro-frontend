import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MOCK_SURVEY_NOTE, MOCK_SURVEY_QUESTIONS } from "@/lib/server/mock-survey";

import { answerSurvey } from "./actions";
import type { SurveyData } from "./survey";
import { SurveyDialog } from "./SurveyDialog";

vi.mock("./actions", () => ({ answerSurvey: vi.fn(), skipSurvey: vi.fn() }));

const SESSION = "00000000-0000-4000-8000-000000000001";

const SURVEY: SurveyData = { sessionId: SESSION, note: MOCK_SURVEY_NOTE, canSkip: true, questions: MOCK_SURVEY_QUESTIONS };

function renderDialog(survey: SurveyData = SURVEY) {
  const onClose = vi.fn();
  const onSubmitted = vi.fn();
  render(<SurveyDialog open onClose={onClose} onSubmitted={onSubmitted} variant="desktop" survey={survey} />);
  return { onClose, onSubmitted, dialog: screen.getByRole("dialog", { name: "¿Qué te pareció la experiencia?" }) };
}

const group = (name: RegExp) => screen.getByRole("radiogroup", { name });

describe("SurveyDialog", () => {
  beforeEach(() => {
    vi.mocked(answerSurvey).mockReset().mockResolvedValue({ ok: true });
  });

  afterEach(() => vi.unstubAllGlobals());

  it("shows the note, the privacy notice and one 1–5 scale per question of the API", () => {
    const { dialog } = renderDialog();
    expect(within(dialog).getByText(MOCK_SURVEY_NOTE)).toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Aviso de privacidad" })).toHaveAttribute("aria-haspopup", "dialog");
    expect(screen.getAllByRole("radiogroup")).toHaveLength(6);
    const usefulness = group(/útil te pareció la simulación/);
    expect(usefulness).toHaveAttribute("aria-required", "true");
    expect(usefulness).toHaveAccessibleName(/Obligatoria/);
    expect(within(usefulness).getAllByRole("radio")).toHaveLength(5);
    expect(within(usefulness).getByRole("radio", { name: "1 de 5, nada" })).toBeInTheDocument();
    expect(within(usefulness).getByRole("radio", { name: "5 de 5, mucho" })).toBeInTheDocument();
    expect(group(/claras te parecieron/)).not.toHaveAttribute("aria-required");
  });

  it("sends only once the required question is answered, with the optional answers given", async () => {
    const { onSubmitted } = renderDialog();
    const send = screen.getByRole("button", { name: "Enviar" });
    expect(send).toBeDisabled();
    await userEvent.click(within(group(/claras te parecieron/)).getByRole("radio", { name: "3 de 5" }));
    expect(send).toBeDisabled();
    await userEvent.click(within(group(/útil te pareció la simulación/)).getByRole("radio", { name: "5 de 5, mucho" }));
    expect(send).toBeEnabled();
    await userEvent.click(send);
    await waitFor(() => expect(onSubmitted).toHaveBeenCalled());
    expect(answerSurvey).toHaveBeenCalledWith({ sessionId: SESSION, answers: { clarity: 3, usefulness: 5 } });
  });

  it("shows that it is sending and then the error of the backend", async () => {
    let finish: (value: { ok: boolean; error?: "not_available" }) => void = () => {};
    vi.mocked(answerSurvey).mockReturnValue(new Promise((resolve) => (finish = resolve)));
    const { onSubmitted } = renderDialog();
    await userEvent.click(within(group(/útil te pareció la simulación/)).getByRole("radio", { name: "2 de 5" }));
    await userEvent.click(screen.getByRole("button", { name: "Enviar" }));
    expect(screen.getByRole("button", { name: "Enviando…" })).toBeDisabled();
    finish({ ok: false, error: "not_available" });
    expect(await screen.findByRole("alert")).toHaveTextContent("La encuesta ya no está disponible para esta sesión.");
    expect(screen.getByRole("button", { name: "Enviar" })).toBeEnabled();
    expect(onSubmitted).not.toHaveBeenCalled();
  });

  it("opens the privacy notice of the app and comes back with the answers kept", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    renderDialog();
    await userEvent.click(within(group(/útil te pareció la simulación/)).getByRole("radio", { name: "4 de 5" }));
    await userEvent.click(screen.getByRole("button", { name: "Aviso de privacidad" }));
    expect(fetch).toHaveBeenCalledWith("/api/notice", expect.anything());
    const notice = await screen.findByRole("dialog", { name: "Información completa" });
    await userEvent.click(within(notice).getByRole("button", { name: "Volver a la encuesta" }));
    expect(await screen.findByRole("dialog", { name: "¿Qué te pareció la experiencia?" })).toBeInTheDocument();
    expect(within(group(/útil te pareció la simulación/)).getByRole("radio", { name: "4 de 5" })).toBeChecked();
  });

  it("closes with Cancelar without sending", async () => {
    const { onClose } = renderDialog();
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onClose).toHaveBeenCalled();
    expect(answerSurvey).not.toHaveBeenCalled();
  });
});
