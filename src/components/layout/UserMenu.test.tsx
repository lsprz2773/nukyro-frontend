import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { UserMenu } from "./UserMenu";

describe("UserMenu", () => {
  afterEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.motion;
    delete document.documentElement.dataset.motionPreference;
  });

  it("opens the account panel and changes the animation preference", async () => {
    render(<UserMenu />);
    const button = screen.getByRole("button", { name: "Menú de usuario" });
    expect(button).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "Tu cuenta" })).toBeVisible();
    expect(screen.getByRole("radio", { name: /Según el sistema/ })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: /Sin animaciones/ }));
    expect(document.documentElement.dataset.motion).toBe("none");
    expect(screen.getByRole("radio", { name: /Sin animaciones/ })).toBeChecked();
  });

  it("closes with Escape and gives the focus back to the button", async () => {
    render(<UserMenu />);
    const button = screen.getByRole("button", { name: "Menú de usuario" });
    await userEvent.click(button);
    await userEvent.tab();
    await userEvent.keyboard("{Escape}");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveFocus();
  });
});
