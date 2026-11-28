import { act, render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock } from "@/test/next-navigation";

import { QUESTIONS, SIMULATED_SEND_MS } from "./content";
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
    expect(desktop.getByRole("heading", { name: QUESTIONS[1].title })).toBeInTheDocument();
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
    expect(desktop.getByRole("heading", { name: QUESTIONS[1].title })).toBeInTheDocument();
  });
});
