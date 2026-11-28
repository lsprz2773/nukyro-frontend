import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { Checkbox } from "./Checkbox";

function Controlled({ variant }: { variant: "desktop" | "mobile" }) {
  const [checked, setChecked] = useState(false);
  return (
    <Checkbox variant={variant} checked={checked} onChange={(e) => setChecked(e.target.checked)}>
      He leído el aviso
    </Checkbox>
  );
}

describe("Checkbox", () => {
  it("toggles from its label and draws the marked box on desktop", async () => {
    const { container } = render(<Controlled variant="desktop" />);
    const box = screen.getByRole("checkbox", { name: "He leído el aviso" });
    expect(box).not.toBeChecked();
    expect(container.querySelector("svg")).toBeNull();
    await userEvent.click(screen.getByText("He leído el aviso"));
    expect(box).toBeChecked();
    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("uses the ☐ / ☑ glyphs on mobile", async () => {
    render(<Controlled variant="mobile" />);
    expect(screen.getByText("☐")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("checkbox"));
    expect(screen.getByText("☑")).toBeInTheDocument();
  });

  it("can be toggled with the keyboard", async () => {
    render(<Controlled variant="desktop" />);
    await userEvent.tab();
    await userEvent.keyboard(" ");
    expect(screen.getByRole("checkbox")).toBeChecked();
  });
});
