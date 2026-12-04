import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock, routerMock } from "@/test/next-navigation";

import { CaseIntroView } from "./CaseIntroView";
import { JourneyView } from "./JourneyView";
import { OutcomeView } from "./OutcomeView";
import { SimulatorView } from "./SimulatorView";

vi.mock("next/navigation", () => navigationMock);

describe("case views", () => {
  const originalMatchMedia = window.matchMedia;
  // Overlays render once, for the layout on screen: these tests use the desktop one.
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
  beforeEach(() => routerMock.push.mockClear());

  it("introduces the case and starts it (Introducción al caso)", () => {
    render(<CaseIntroView />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("heading", { name: "Introducción al caso", level: 2 })).toBeInTheDocument();
    expect(desktop.getByText("Tu rol en el caso")).toBeInTheDocument();
    expect(desktop.getByRole("link", { name: "Comenzar caso" })).toHaveAttribute(
      "href",
      "/case/simulator",
    );
    expect(layout("mobile").getByText("Contexto:")).toBeInTheDocument();
  });

  it("asks to choose an option before confirming (Simulador de decisiones)", () => {
    render(<SimulatorView />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("heading", { name: "¿Compartirías el listado completo de becarios?" })).toBeInTheDocument();
    expect(desktop.getByRole("button", { name: "Elige una opción" })).toBeDisabled();
    expect(layout("mobile").getByRole("button", { name: "Confirmar decisión" })).toBeDisabled();
  });

  it("enables the confirmation once an option is chosen (Opción seleccionada)", async () => {
    render(<SimulatorView />);
    const desktop = layout("desktop");
    await userEvent.click(desktop.getByRole("radio", { name: /Revisar permisos/ }));
    expect(desktop.getByRole("radio", { name: /Revisar permisos/ })).toBeChecked();
    expect(desktop.getByRole("button", { name: "Confirmar decisión" })).toBeEnabled();
    expect(layout("mobile").getByText("Seleccionada")).toBeInTheDocument();
  });

  it("opens the case context from the rail and the banner (Contexto del caso abierto)", async () => {
    render(<SimulatorView />);
    await userEvent.click(layout("desktop").getByRole("button", { name: "Contexto" }));
    expect(screen.getByRole("dialog", { name: "Contexto del caso" })).toBeInTheDocument();
    expect(screen.getByText("Coordinador")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Volver a la decisión" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await userEvent.click(layout("desktop").getByRole("button", { name: "Ver contexto completo" }));
    expect(screen.getByRole("dialog", { name: "Contexto del caso" })).toBeInTheDocument();
  });

  it("shows the support information and keeps the selection (Información de apoyo)", async () => {
    render(<SimulatorView initialState="selected" />);
    await userEvent.click(layout("desktop").getByRole("button", { name: "Información de apoyo" }));
    expect(screen.getByRole("dialog", { name: "Información de apoyo" })).toHaveTextContent(
      "Permisos y propósito",
    );
    await userEvent.click(screen.getByRole("button", { name: "Volver al simulador" }));
    expect(layout("desktop").getByRole("radio", { name: /Revisar permisos/ })).toBeChecked();
  });

  it("confirms the decision and shows the outcome (Confirmación de decisión)", async () => {
    render(<SimulatorView initialState="confirm" />);
    const dialog = screen.getByRole("dialog", { name: "Confirma tu decisión" });
    expect(dialog).toHaveTextContent("antes de compartir los datos");
    await userEvent.click(screen.getByRole("button", { name: "Confirmar y continuar" }));
    expect(routerMock.push).toHaveBeenCalledWith("/case/outcome");
  });

  it("shows the effects of the decisions (Desenlace del caso)", async () => {
    render(<OutcomeView />);
    expect(layout("desktop").getByText("Para la operación")).toBeInTheDocument();
    expect(layout("desktop").getByRole("link", { name: "Ver mi recorrido" })).toHaveAttribute(
      "href",
      "/case/journey",
    );
    const mobile = layout("mobile");
    const toggle = mobile.getByRole("button", { name: /Para los estudiantes/ });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("lists the journey and asks to reflect without free text (Recorrido y retroalimentación)", () => {
    render(<JourneyView />);
    const desktop = layout("desktop");
    expect(desktop.getByText("Dilema 02")).toBeInTheDocument();
    expect(desktop.getByText(/información adicional/)).toBeInTheDocument();
    expect(desktop.queryByRole("textbox")).not.toBeInTheDocument();
    expect(layout("mobile").queryByRole("textbox")).not.toBeInTheDocument();
    expect(desktop.getByRole("link", { name: "Continuar al postest" })).toHaveAttribute(
      "href",
      "/posttest",
    );
  });

  it("opens the case context from the rail in the outcome view", async () => {
    render(<OutcomeView />);
    await userEvent.click(layout("desktop").getByRole("button", { name: "Contexto" }));
    const panel = screen.getByRole("dialog", { name: "Contexto del caso" });
    await userEvent.click(within(panel).getByRole("button", { name: "Volver" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
