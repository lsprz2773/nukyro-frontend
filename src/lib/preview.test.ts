import { afterEach, describe, expect, it, vi } from "vitest";

import { isPreviewEnabled, resolvePreviewState } from "./preview";

const STATES = ["none", "in-progress", "checking"] as const;

describe("state preview (?state=)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is only on when NUKYRO_PREVIEW_ENABLED is exactly 'true'", () => {
    vi.stubEnv("NUKYRO_PREVIEW_ENABLED", "true");
    expect(isPreviewEnabled()).toBe(true);
    vi.stubEnv("NUKYRO_PREVIEW_ENABLED", "false");
    expect(isPreviewEnabled()).toBe(false);
    vi.stubEnv("NUKYRO_PREVIEW_ENABLED", "");
    expect(isPreviewEnabled()).toBe(false);
  });

  it("returns the requested state when it is valid", () => {
    expect(resolvePreviewState("checking", STATES, "none", true)).toBe("checking");
    expect(resolvePreviewState(["in-progress", "checking"], STATES, "none", true)).toBe(
      "in-progress",
    );
  });

  it("falls back on unknown or missing values", () => {
    expect(resolvePreviewState("nope", STATES, "none", true)).toBe("none");
    expect(resolvePreviewState(undefined, STATES, "none", true)).toBe("none");
  });

  it("ignores the URL when the preview is off", () => {
    expect(resolvePreviewState("checking", STATES, "none", false)).toBe("none");
  });
});
