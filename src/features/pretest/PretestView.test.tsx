import { act, render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock } from "@/test/next-navigation";

import { SAMPLE_QUESTIONS, SIMULATED_SEND_MS } from "./content";
import { PretestView } from "./PretestView";

vi.mock("next/navigation", () => navigationMock);

describe("PretestView", () => {
  afterEach(() => vi.useRealTimers());

  it("blocks moving on until an option is chosen (Pregunta sin responder)", async () => {
    render(<PretestView />);
    const desktop = layout("desktop");
    expect(desktop.getByText("ANTES DE CONOCER EL CASO · PREGUNTA 1 DE 5")).toBeInTheDocument();
    expect(desktop.getByRole("button", { name: "Elige una opción" })).toBeDisabled();
    expect(desktop.getByRole("link", { name: "Volver a instrucciones" })).toHaveAttribute(
      "href",
      "/instructions",
    );
    expect(layout("mobile").getByRole("button", { name: "Siguiente pregunta" })).toBeDisabled();
    await userEvent.click(desktop.getByRole("radio", { name: /Que permita conocer/ }));
    expect(desktop.getByRole("radio", { name: /Que permita conocer/ })).toBeChecked();
    await userEvent.click(desktop.getByRole("button", { name: "Siguiente pregunta" }));
    expect(desktop.getByRole("heading", { name: SAMPLE_QUESTIONS[1].title })).toBeInTheDocument();
    await userEvent.click(desktop.getByRole("button", { name: "Anterior" }));
    expect(desktop.getByRole("radio", { name: /Que permita conocer/ })).toBeChecked();
  });

  it("shows the last question with an answer and leads to the review (Última pregunta)", async () => {
    render(<PretestView initialState="last-question" />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("radio", { name: /Conservar todos los datos/ })).toBeChecked();
    expect(layout("mobile").getByText("Seleccionada")).toBeInTheDocument();
    await userEvent.click(desktop.getByRole("button", { name: "Revisar respuestas" }));
    expect(desktop.getByRole("heading", { name: "Revisa tus respuestas" })).toBeInTheDocument();
  });

  it("lists every answer and lets you edit one (Revisión antes de enviar)", async () => {
    render(<PretestView initialState="review" />);
    const desktop = layout("desktop");
    expect(desktop.getByText("5 de 5 respondidas · Ejemplo ilustrativo")).toBeInTheDocument();
    expect(desktop.getByText("C · Para la finalidad informada.")).toBeInTheDocument();
    await userEvent.click(desktop.getByRole("button", { name: "Editar la respuesta 2" }));
    expect(desktop.getByRole("heading", { name: SAMPLE_QUESTIONS[1].title })).toBeInTheDocument();
  });

  it("sends the evaluation and confirms it (Enviando y Evaluación enviada)", () => {
    vi.useFakeTimers();
    render(<PretestView initialState="review" />);
    const desktop = layout("desktop");
    act(() => desktop.getByRole("button", { name: "Enviar evaluación" }).click());
    expect(desktop.getByRole("heading", { name: "Estamos enviando tu evaluación" })).toBeInTheDocument();
    expect(desktop.getByRole("button", { name: "Enviando…" })).toBeDisabled();
    act(() => vi.advanceTimersByTime(SIMULATED_SEND_MS));
    expect(desktop.getByRole("heading", { name: "Evaluación inicial enviada" })).toBeInTheDocument();
    expect(desktop.getByRole("link", { name: "Conocer el caso" })).toHaveAttribute("href", "/case");
  });

  it("offers to retry or go back after a failed send (Error de envío)", async () => {
    render(<PretestView initialState="error" />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("alert")).toHaveTextContent("Puedes volver a intentarlo");
    expect(desktop.getByRole("button", { name: "Reintentar envío" })).toBeInTheDocument();
    await userEvent.click(desktop.getByRole("button", { name: "Volver a revisión" }));
    expect(desktop.getByRole("heading", { name: "Revisa tus respuestas" })).toBeInTheDocument();
  });
});
