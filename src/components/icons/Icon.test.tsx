import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Icon } from "./Icon";
import { ICONS } from "./icon-data";

describe("Icon", () => {
  it("is decorative by default", () => {
    const { container } = render(<Icon name="home" size={22} />);
    const svg = container.querySelector("svg");
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).toHaveAttribute("stroke", "currentColor");
    expect(svg).toHaveAttribute("width", "22");
  });

  it("exposes a name when it has a label", () => {
    render(<Icon name="search" size={20} label="Buscar" />);
    expect(screen.getByRole("img", { name: "Buscar" })).toBeInTheDocument();
  });

  it("draws every path exported from Figma with a fixed stroke", () => {
    const { container } = render(<Icon name="help" size={22} />);
    const paths = container.querySelectorAll("path");
    expect(paths).toHaveLength(ICONS.help.paths.length);
    paths.forEach((path) => expect(path).toHaveAttribute("vector-effect", "non-scaling-stroke"));
  });
});
