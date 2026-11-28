import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock } from "@/test/next-navigation";

import { SummaryView } from "./SummaryView";

vi.mock("next/navigation", () => navigationMock);

describe("SummaryView", () => {
  it("shows the available results and goes back home (Resultados disponibles)", () => {
    render(<SummaryView />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("heading", { name: "Tu experiencia" })).toBeInTheDocument();
    expect(desktop.getByText(/Tus evaluaciones están respondidas/)).toBeInTheDocument();
    expect(desktop.getByText("50 / 100")).toBeInTheDocument();
    expect(desktop.getByText("70 / 100")).toBeInTheDocument();
    expect(desktop.getByRole("link", { name: "Ver desenlace del caso" })).toHaveAttribute("href", "/case/outcome");
    expect(desktop.getByRole("link", { name: "Volver al inicio" })).toHaveAttribute("href", "/");
    const mobile = layout("mobile");
    expect(mobile.getByText("Cambio observado: +20 puntos porcentuales")).toBeInTheDocument();
    expect(mobile.getByRole("link", { name: /Consultar mi recorrido/ })).toHaveAttribute("href", "/case/journey");
  });

  it("skips the voluntary survey", async () => {
    render(<SummaryView />);
    await userEvent.click(layout("desktop").getByRole("button", { name: "Omitir" }));
    expect(layout("desktop").queryByText("Encuesta de utilidad · Voluntaria")).not.toBeInTheDocument();
    expect(layout("mobile").queryByText("Encuesta de utilidad")).not.toBeInTheDocument();
  });

  it("marks the pending evaluation and continues it (Evaluaciones pendientes)", () => {
    render(<SummaryView initialState="pending" />);
    const desktop = layout("desktop");
    expect(desktop.getByText(/Tienes una evaluación pendiente/)).toBeInTheDocument();
    expect(desktop.getByText("Hay una evaluación pendiente")).toBeInTheDocument();
    expect(desktop.getByText("Enviada")).toBeInTheDocument();
    expect(desktop.getByRole("link", { name: "Continuar evaluación" })).toHaveAttribute("href", "/case/journey");
    const mobile = layout("mobile");
    expect(mobile.getByText("↥ Enviada")).toBeInTheDocument();
    expect(mobile.getByText("○ Pendiente")).toBeInTheDocument();
  });

  it("explains why the comparison is not available (Comparación pendiente)", () => {
    render(<SummaryView initialState="comparison-pending" />);
    const desktop = layout("desktop");
    expect(desktop.getByText(/Hay respuestas pendientes y resultados aún no disponibles/)).toBeInTheDocument();
    expect(desktop.getByText("Postest · Enviada")).toBeInTheDocument();
    expect(desktop.getByText("Sin resultado")).toBeInTheDocument();
    expect(
      layout("mobile").getByText("Comparación no disponible: falta el resultado del postest."),
    ).toBeInTheDocument();
  });
});
