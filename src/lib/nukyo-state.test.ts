import { describe, expect, it } from "vitest";

import { nukyoForNode, nukyoForWelcome } from "./nukyo-state";

describe("Nukyo's state from the backend", () => {
  it("follows the welcome state", () => {
    expect(nukyoForWelcome("none")).toBe("idle");
    expect(nukyoForWelcome("in-progress")).toBe("notify");
    expect(nukyoForWelcome("finished")).toBe("wink");
    expect(nukyoForWelcome("checking")).toBe("thinking");
    expect(nukyoForWelcome("error")).toBe("alert");
  });

  it("follows the type of the current node of the simulator", () => {
    expect(nukyoForNode("intro")).toBe("idle");
    expect(nukyoForNode("info")).toBe("idle");
    expect(nukyoForNode("decision")).toBe("thinking");
    expect(nukyoForNode("decision", { selected: true })).toBe("wide");
    expect(nukyoForNode("event")).toBe("notify");
    expect(nukyoForNode("outcome")).toBe("wink");
  });
});
