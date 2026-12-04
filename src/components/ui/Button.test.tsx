import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Button, ButtonLink } from "./Button";

describe("Button", () => {
  it("is a plain button that responds to clicks", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Comenzar</Button>);
    const button = screen.getByRole("button", { name: "Comenzar" });
    expect(button).toHaveAttribute("type", "button");
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("does not respond while disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} disabled>
        Elige una opción
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Elige una opción" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("uses the brand gradient in its mobile variant", () => {
    render(<Button variant="gradient">Comenzar</Button>);
    expect(screen.getByRole("button", { name: "Comenzar" })).toHaveClass("bg-brand-gradient");
  });

  it("can be a link", () => {
    render(<ButtonLink href="/instructions">Comenzar</ButtonLink>);
    expect(screen.getByRole("link", { name: "Comenzar" })).toHaveAttribute("href", "/instructions");
  });
});
