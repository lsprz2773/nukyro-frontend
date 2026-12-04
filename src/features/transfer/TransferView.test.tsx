import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock, routerMock } from "@/test/next-navigation";

import { SAMPLE_QUESTIONS as SITUATIONS } from "./content";
import { TransferView } from "./TransferView";

vi.mock("next/navigation", () => navigationMock);

describe("TransferView", () => {
  const originalMatchMedia = window.matchMedia;
  // Dialogs render once, for the layout on screen: these tests use the desktop one.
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

  it("shows the first situation and marks answered ones (Transferencia del aprendizaje)", async () => {
    render(<TransferView />);
    const desktop = layout("desktop");
    expect(desktop.getByText("SITUACIÓN 1 DE 5")).toBeInTheDocument();
    expect(desktop.getByRole("heading", { name: SITUATIONS[0].title })).toBeInTheDocument();
    expect(desktop.getByRole("link", { name: "Anterior" })).toHaveAttribute("href", "/posttest");
    expect(layout("mobile").getByRole("button", { name: "Anterior" })).toBeDisabled();
    expect(desktop.queryByRole("textbox")).not.toBeInTheDocument();
    await userEvent.click(desktop.getByRole("radio", { name: /Acordar con el proveedor/ }));
    await userEvent.click(desktop.getByRole("button", { name: "Siguiente situación" }));
    expect(desktop.getByText("SITUACIÓN 2 DE 5")).toBeInTheDocument();
    expect(desktop.getByRole("button", { name: /Situación 01.*Respondida/ })).toBeInTheDocument();
    expect(layout("mobile").getByText("2 de 5")).toBeInTheDocument();
    await userEvent.click(desktop.getByRole("button", { name: /Situación 01/ }));
    expect(desktop.getByRole("radio", { name: /Acordar con el proveedor/ })).toBeChecked();
  });

  it("asks to review the pending situations before finishing (Revisión de situaciones pendientes)", async () => {
    render(<TransferView initialState="pending" />);
    const dialog = screen.getByRole("dialog", { name: "Tienes situaciones pendientes" });
    expect(within(dialog).getByText("3 de 5 situaciones respondidas")).toBeInTheDocument();
    expect(within(dialog).getByText("Situación 03 · Pendiente")).toBeInTheDocument();
    expect(within(dialog).getByText("Situación 05 · Pendiente")).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Revisar pendientes" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(layout("desktop").getByText("SITUACIÓN 3 DE 5")).toBeInTheDocument();
  });

  it("keeps reviewing when the window is dismissed", async () => {
    render(<TransferView initialState="pending" />);
    await userEvent.click(screen.getByRole("button", { name: "Seguir revisando" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(layout("desktop").getByText("SITUACIÓN 5 DE 5")).toBeInTheDocument();
    await userEvent.click(layout("desktop").getByRole("button", { name: "Finalizar evaluación" }));
    expect(screen.getByRole("dialog", { name: "Tienes situaciones pendientes" })).toBeInTheDocument();
  });

  it("confirms the send when every situation has an answer (Confirmación de envío)", async () => {
    render(<TransferView initialState="confirm" />);
    const dialog = screen.getByRole("dialog", { name: "¿Finalizar la evaluación?" });
    expect(within(dialog).getByText("5 de 5 situaciones respondidas")).toBeInTheDocument();
    expect(within(dialog).getByText("Todas las situaciones tienen respuesta.")).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Confirmar envío" }));
    await waitFor(() => expect(routerMock.push).toHaveBeenCalledWith("/causal"));
  });
});
