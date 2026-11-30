import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { NoticeContent } from "@/lib/notice";
import { layout } from "@/test/layout";
import { navigationMock } from "@/test/next-navigation";

import { startJourney } from "./actions";
import { InstructionsView } from "./InstructionsView";

vi.mock("next/navigation", () => navigationMock);
vi.mock("./actions", () => ({ startJourney: vi.fn() }));

const NOTICE: NoticeContent = {
  demo: false,
  sections: [
    { title: "Entidad responsable", text: "Universidad de ejemplo" },
    { title: "Datos que se registran", text: "Decisiones del caso" },
    { title: "Finalidades", text: "Operar el simulador" },
    { title: "Plazo de conservación", text: "90 días" },
    { title: "Contacto y ejercicio de derechos", text: "privacidad@example.test" },
  ],
  documents: [
    { type: "privacy_notice", version: "V2", title: "Aviso de privacidad", text: "Texto del aviso" },
    { type: "terms", version: "V2", title: "Términos y condiciones", text: "Texto de los términos" },
  ],
};

describe("InstructionsView", () => {
  beforeEach(() => vi.mocked(startJourney).mockReset());

  it("explains the journey, how to take part and the data use", () => {
    render(<InstructionsView />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("heading", { name: "El recorrido, en breve" })).toBeInTheDocument();
    expect(desktop.getByText("Etapa 2 de 12")).toBeInTheDocument();
    expect(desktop.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
    expect(desktop.getByText("Confirma tus decisiones")).toBeInTheDocument();
    expect(desktop.getByText("Contenido ilustrativo")).toBeInTheDocument();
    expect(desktop.getByText("Sobre tu progreso")).toBeInTheDocument();
    expect(desktop.getByRole("button", { name: "Continuar al pretest" })).toBeEnabled();
    expect(desktop.getByRole("link", { name: "Volver" })).toHaveAttribute("href", "/");
    const mobile = layout("mobile");
    expect(mobile.getByText("Etapa 02 de 12")).toBeInTheDocument();
    expect(mobile.getByRole("heading", { level: 1 })).toHaveTextContent("Antes de comenzar");
  });

  it("shows the notice in force of the backend instead of the illustrative copy", () => {
    render(<InstructionsView notice={NOTICE} />);
    const desktop = layout("desktop");
    expect(desktop.getByText("Universidad de ejemplo")).toBeInTheDocument();
    expect(desktop.queryByText("Contenido ilustrativo")).not.toBeInTheDocument();
    expect(layout("mobile").getByText("90 días")).toBeInTheDocument();
  });

  it("asks for the three acceptances before starting", async () => {
    render(<InstructionsView notice={NOTICE} />);
    const desktop = layout("desktop");
    await userEvent.click(desktop.getByRole("button", { name: "Continuar al pretest" }));
    expect(desktop.getByRole("alert")).toHaveTextContent("Marca las tres casillas para continuar.");
    expect(startJourney).not.toHaveBeenCalled();

    await userEvent.click(desktop.getByRole("checkbox", { name: "Tengo 18 años o más." }));
    await userEvent.click(desktop.getByRole("checkbox", { name: /He leído y acepto el Aviso de privacidad/ }));
    await userEvent.click(desktop.getByRole("checkbox", { name: /Acepto los Términos y condiciones/ }));
    expect(desktop.queryByRole("alert")).not.toBeInTheDocument();
    await userEvent.click(desktop.getByRole("button", { name: "Continuar al pretest" }));
    expect(startJourney).toHaveBeenCalledWith({
      acceptance: { age: true, privacy: true, terms: true },
      forceNew: false,
    });
  });

  it("waits for the session before taking the acceptances (loading)", () => {
    render(<InstructionsView loading />);
    const desktop = layout("desktop");
    for (const box of desktop.getAllByRole("checkbox")) expect(box).toBeDisabled();
    expect(desktop.getByRole("button", { name: "Preparando tu sesión…" })).toBeDisabled();
  });

  it("starts directly when the documents were already accepted, and can start a new session", async () => {
    render(<InstructionsView notice={NOTICE} needsAcceptance={false} forceNew />);
    const mobile = layout("mobile");
    expect(mobile.queryByRole("checkbox")).not.toBeInTheDocument();
    await userEvent.click(mobile.getByRole("button", { name: "Continuar al pretest" }));
    expect(startJourney).toHaveBeenCalledWith({ acceptance: undefined, forceNew: true });
  });

  it("brings the boxes back when the backend asks for them again", async () => {
    vi.mocked(startJourney).mockResolvedValue({
      needsAcceptance: true,
      formError: "Los documentos se actualizaron. Revísalos y marca las tres casillas para continuar.",
    });
    render(<InstructionsView notice={NOTICE} needsAcceptance={false} />);
    const desktop = layout("desktop");
    await userEvent.click(desktop.getByRole("button", { name: "Continuar al pretest" }));
    expect(await desktop.findByRole("checkbox", { name: "Tengo 18 años o más." })).not.toBeChecked();
    expect(desktop.getByRole("alert")).toHaveTextContent("Los documentos se actualizaron.");
  });

  it("reports a backend that does not answer", async () => {
    vi.mocked(startJourney).mockResolvedValue({ formError: "No pudimos conectar con el servidor." });
    render(<InstructionsView notice={NOTICE} needsAcceptance={false} />);
    const desktop = layout("desktop");
    await userEvent.click(desktop.getByRole("button", { name: "Continuar al pretest" }));
    expect(await desktop.findByRole("alert")).toHaveTextContent("No pudimos conectar con el servidor.");
  });

  it("opens the notice and the terms from the boxes", async () => {
    render(<InstructionsView notice={NOTICE} />);
    await userEvent.click(layout("desktop").getByRole("button", { name: "Términos y condiciones" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Texto de los términos");
    expect(dialog).toHaveTextContent("Términos y condiciones · versión V2");
    await userEvent.click(within(dialog).getByRole("button", { name: "Volver a instrucciones" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens and closes the full notice (Detalle del aviso)", async () => {
    render(<InstructionsView />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await userEvent.click(
      layout("desktop").getByRole("button", { name: "Consultar información completa" }),
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Datos que se registran");
    expect(dialog).toHaveTextContent("PROTOTIPO");
    await userEvent.click(screen.getByRole("button", { name: "Volver a instrucciones" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("starts with the notice open in the notice state", async () => {
    render(<InstructionsView initialState="notice" />);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
