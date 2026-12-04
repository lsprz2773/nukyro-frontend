import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { DesktopFrame } from "./DesktopFrame";
import { MobileFrame } from "./MobileFrame";
import { MAIN_ID } from "./SkipLink";

describe("SkipLink", () => {
  it("points the desktop frame to its main content", () => {
    render(
      <DesktopFrame eyebrow="E" title="T">
        <p>Contenido</p>
      </DesktopFrame>,
    );
    expect(screen.getByRole("link", { name: "Saltar al contenido" })).toHaveAttribute(
      "href",
      `#${MAIN_ID.desktop}`,
    );
    expect(screen.getByRole("main")).toHaveAttribute("id", MAIN_ID.desktop);
  });

  it("points the mobile frame to its own main content", () => {
    render(
      <MobileFrame navigation="N">
        <p>Contenido</p>
      </MobileFrame>,
    );
    expect(screen.getByRole("link", { name: "Saltar al contenido" })).toHaveAttribute(
      "href",
      `#${MAIN_ID.mobile}`,
    );
    expect(screen.getByRole("main")).toHaveAttribute("id", MAIN_ID.mobile);
  });
});
