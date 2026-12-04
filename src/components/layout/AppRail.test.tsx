import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AppRail } from "./AppRail";

describe("AppRail", () => {
  it("shows Inicio, Caso, Progreso and Ayuda by default", () => {
    render(<AppRail active="home" />);
    const nav = screen.getByRole("navigation", { name: "Navegación principal" });
    expect(nav).toHaveTextContent(/Inicio.*Caso.*Progreso.*Ayuda/);
    expect(screen.getByRole("link", { name: "Inicio" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Caso" })).not.toHaveAttribute("aria-current");
  });

  it("runs the action of items without a route", async () => {
    const onAction = vi.fn();
    render(
      <AppRail
        items={["home", "case", "context", "progress", "help"]}
        active="case"
        onAction={onAction}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Contexto" }));
    expect(onAction).toHaveBeenCalledWith("context");
  });
});
