import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock, routerMock } from "@/test/next-navigation";

import { SAMPLE_QUESTIONS as QUESTIONS, visibleQuestions } from "./content";
import { PosttestView } from "./PosttestView";

vi.mock("next/navigation", () => navigationMock);

describe("PosttestView", () => {
  beforeEach(() => routerMock.push.mockClear());

  it("blocks moving on until an alternative is chosen (Postest)", async () => {
    render(<PosttestView />);
    const desktop = layout("desktop");
    expect(desktop.getByText("POSTEST · CASO DE BECAS · PREGUNTA 01")).toBeInTheDocument();
    expect(desktop.getByRole("heading", { name: QUESTIONS[0].title })).toBeInTheDocument();
    expect(desktop.getByRole("button", { name: "Elige una opción" })).toBeDisabled();
    expect(desktop.getByRole("link", { name: "Anterior" })).toHaveAttribute("href", "/case/journey");
    const mobile = layout("mobile");
    expect(mobile.getByRole("button", { name: "Anterior" })).toBeDisabled();
    expect(mobile.getByRole("button", { name: "Siguiente pregunta" })).toBeDisabled();
    expect(mobile.getByText("Pregunta 01")).toBeInTheDocument();
  });

  it("answers every question and goes to the transfer evaluation", async () => {
    render(<PosttestView />);
    const desktop = layout("desktop");
    for (let i = 0; i < QUESTIONS.length; i++) {
      await userEvent.click(desktop.getAllByRole("radio")[0]);
      const last = i === QUESTIONS.length - 1;
      await userEvent.click(
        desktop.getByRole("button", { name: last ? "Finalizar postest" : "Siguiente pregunta" }),
      );
    }
    expect(routerMock.push).toHaveBeenCalledWith("/transfer");
  });

  it("opens an answered question from Tu avance and keeps the answer", async () => {
    render(<PosttestView />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("button", { name: "Pregunta 2" })).toBeDisabled();
    await userEvent.click(desktop.getByRole("radio", { name: /La autorización/ }));
    await userEvent.click(desktop.getByRole("button", { name: "Siguiente pregunta" }));
    expect(desktop.getByText("POSTEST · CASO DE BECAS · PREGUNTA 02")).toBeInTheDocument();
    await userEvent.click(desktop.getByRole("button", { name: "Pregunta 1, respondida" }));
    expect(desktop.getByRole("radio", { name: /La autorización/ })).toBeChecked();
  });

  it("shows three numbers around the current question", () => {
    expect(visibleQuestions(0, 4)).toEqual({ numbers: [0, 1, 2], more: true });
    expect(visibleQuestions(2, 4)).toEqual({ numbers: [1, 2, 3], more: false });
    expect(visibleQuestions(0, 2)).toEqual({ numbers: [0, 1], more: false });
  });

  it("moves the focus to the new question title", async () => {
    render(<PosttestView />);
    const desktop = layout("desktop");
    await userEvent.click(desktop.getByRole("radio", { name: /La autorización/ }));
    await userEvent.click(desktop.getByRole("button", { name: "Siguiente pregunta" }));
    expect(desktop.getByRole("heading", { name: QUESTIONS[1].title })).toHaveFocus();
  });
});
