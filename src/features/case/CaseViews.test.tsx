import { render } from "@testing-library/react";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock, routerMock } from "@/test/next-navigation";

import { CaseIntroView } from "./CaseIntroView";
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
});
