// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { newestSession, resumePathOf } from "./journey";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));

const node = (type: string) => ({ key: "n", type, title: "", body: "" });

describe("current session", () => {
  it("is the newest one (the backend lists them oldest first)", () => {
    const sessions = [{ id: "old" }, { id: "new" }] as never[];
    expect(newestSession({ sessions })).toEqual({ id: "new" });
    expect(newestSession({ sessions: [] })).toBeNull();
  });

  it("resumes at the stage of its last confirmed milestone", () => {
    expect(resumePathOf({ state: "started", current_node: node("intro") })).toBe("/pretest");
    expect(resumePathOf({ state: "in_scenario", current_node: node("intro") })).toBe("/case");
    expect(resumePathOf({ state: "in_scenario", current_node: node("decision") })).toBe("/case/simulator");
    expect(resumePathOf({ state: "outcome_reached", current_node: node("outcome") })).toBe("/case/outcome");
    expect(resumePathOf({ state: "completed", current_node: node("outcome") })).toBe("/summary");
    expect(resumePathOf({ state: "unknown", current_node: node("intro") })).toBe("/");
  });
});
