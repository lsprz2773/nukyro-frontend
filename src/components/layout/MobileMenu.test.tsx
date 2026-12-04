import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { MobileFrame } from "./MobileFrame";

describe("MobileMenu", () => {
  it("opens the sections, the account and the animation setting", async () => {
    render(
      <MobileFrame navigation="Evaluación  /  Postest">
        <p>Contenido</p>
      </MobileFrame>,
    );
    const trigger = screen.getByRole("button", { name: "Abrir menú" });
    await userEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Menú" });
    expect(within(dialog).getByRole("link", { name: "Progreso" })).toHaveAttribute("href", "/summary");
    expect(within(dialog).getByRole("link", { name: "Ayuda" })).toHaveAttribute("href", "/instructions");
    expect(within(dialog).getByRole("group", { name: "Animaciones" })).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole("button", { name: "Cerrar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
