import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { Modal } from "./Modal";

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}>Abrir</button>
      <Modal open={open} onClose={() => setOpen(false)} labelledBy="t" variant="desktop">
        <h2 id="t">Título</h2>
        <button>Uno</button>
        <button onClick={() => setOpen(false)}>Dos</button>
      </Modal>
    </>
  );
}

describe("Modal", () => {
  it("traps the focus and gives it back when it closes", async () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Abrir" });
    await userEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: "Título" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Uno" })).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Uno" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Dos" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes with the veil", async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir" }));
    await userEvent.click(screen.getByTestId("modal-veil"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("makes the page behind it inert while it is open", async () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Abrir" });
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("inert");
    await userEvent.keyboard("{Escape}");
    expect(trigger).not.toHaveAttribute("inert");
    expect(trigger).toHaveFocus();
  });
});
