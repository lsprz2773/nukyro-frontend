import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock } from "@/test/next-navigation";

import { InstructionsView } from "./InstructionsView";

vi.mock("next/navigation", () => navigationMock);

describe("InstructionsView", () => {
  it("explains the journey, how to take part and the data use", () => {
    render(<InstructionsView />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("heading", { name: "El recorrido, en breve" })).toBeInTheDocument();
    expect(desktop.getByText("Etapa 2 de 12")).toBeInTheDocument();
    expect(desktop.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
    expect(desktop.getByText("Confirma tus decisiones")).toBeInTheDocument();
    expect(desktop.getByText("Contenido ilustrativo")).toBeInTheDocument();
    expect(desktop.getByText("Sobre tu progreso")).toBeInTheDocument();
    expect(desktop.getByRole("link", { name: "Continuar al pretest" })).toHaveAttribute(
      "href",
      "/pretest",
    );
    expect(desktop.getByRole("link", { name: "Volver" })).toHaveAttribute("href", "/");
    const mobile = layout("mobile");
    expect(mobile.getByText("Etapa 02 de 12")).toBeInTheDocument();
    expect(mobile.getByRole("heading", { level: 1 })).toHaveTextContent("Antes de comenzar");
  });
});
