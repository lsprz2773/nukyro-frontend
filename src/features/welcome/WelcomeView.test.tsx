import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock } from "@/test/next-navigation";

import { SIMULATED_CHECK_MS } from "./session";
import { WelcomeView } from "./WelcomeView";

vi.mock("next/navigation", () => navigationMock);

describe("WelcomeView", () => {
  afterEach(() => vi.useRealTimers());

  it("without a session invites to start (Sin sesión)", () => {
    render(<WelcomeView />);
    const desktop = layout("desktop");
    expect(
      desktop.getByRole("heading", { name: "Cada decisión deja una huella" }),
    ).toBeInTheDocument();
    expect(desktop.getByText("Comienza una nueva experiencia.")).toBeInTheDocument();
    expect(desktop.getByRole("link", { name: "Comenzar" })).toHaveAttribute("href", "/instructions");
    expect(desktop.getByRole("heading", { name: "¿Qué harás durante la experiencia?" })).toBeInTheDocument();
    expect(desktop.getByText("Analizar situaciones")).toBeInTheDocument();
    const mobile = layout("mobile");
    expect(mobile.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Cada decisióndeja una huella",
    );
    expect(mobile.getByRole("link", { name: "Comenzar" })).toHaveAttribute("href", "/instructions");
  });

  it("offers to resume a session in progress (Sesión en curso)", () => {
    render(<WelcomeView initialState="in-progress" />);
    const desktop = layout("desktop");
    expect(desktop.getByText("Encontramos una sesión en curso.")).toBeInTheDocument();
    expect(desktop.getByRole("link", { name: "Reanudar" })).toHaveAttribute(
      "href",
      "/case/simulator",
    );
    expect(desktop.getByRole("button", { name: "Comenzar nueva sesión" })).toBeInTheDocument();
    expect(
      layout("mobile").getByText("Continúa desde tu último avance confirmado."),
    ).toBeInTheDocument();
  });

  it("resumes at the stage of the newest session", () => {
    render(<WelcomeView initialState="in-progress" resumeHref="/case/outcome" live />);
    expect(layout("desktop").getByRole("link", { name: "Reanudar" })).toHaveAttribute("href", "/case/outcome");
    expect(layout("mobile").getByRole("link", { name: "Reanudar" })).toHaveAttribute("href", "/case/outcome");
  });

  it("offers the summary of a finished experience (Experiencia terminada)", () => {
    render(<WelcomeView initialState="finished" />);
    const desktop = layout("desktop");
    expect(desktop.getByText("Hay una experiencia terminada disponible.")).toBeInTheDocument();
    expect(desktop.getByRole("link", { name: "Consultar mi resumen" })).toHaveAttribute(
      "href",
      "/summary",
    );
    expect(desktop.getByRole("button", { name: "Comenzar nueva sesión" })).toBeInTheDocument();
  });

  it("disables the action while checking the session (Comprobando sesión)", () => {
    render(<WelcomeView initialState="checking" />);
    expect(layout("desktop").getByRole("button", { name: "Comprobando…" })).toBeDisabled();
    expect(layout("mobile").getByRole("button", { name: "Comprobando…" })).toBeDisabled();
  });

  it("shows the error and retries the check (Error de comprobación)", () => {
    vi.useFakeTimers();
    render(<WelcomeView initialState="error" />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("alert")).toHaveTextContent("No pudimos comprobar tu sesión.");
    act(() => desktop.getByRole("button", { name: "Reintentar" }).click());
    expect(desktop.getByRole("button", { name: "Comprobando…" })).toBeDisabled();
    act(() => vi.advanceTimersByTime(SIMULATED_CHECK_MS));
    expect(desktop.getByText("Encontramos una sesión en curso.")).toBeInTheDocument();
  });

  it("asks before starting a new session (Confirmar nueva sesión)", async () => {
    render(<WelcomeView initialState="in-progress" />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await userEvent.click(layout("desktop").getByRole("button", { name: "Comenzar nueva sesión" }));
    const dialog = screen.getByRole("dialog", { name: "¿Comenzar una nueva sesión?" });
    expect(dialog).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Conservar mi sesión" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens with the dialog in the confirm state and leads to the instructions for a new session", async () => {
    render(<WelcomeView initialState="confirm-new" />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Continuar" })).toHaveAttribute(
      "href",
      "/instructions?new=1",
    );
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
