import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { NUKYO_MOTION_MS, useNukyoStill } from "./useNukyoStill";

describe("useNukyoStill", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    delete document.documentElement.dataset.motion;
  });

  it("moves for 5 seconds per state, then stays still", () => {
    const { result, rerender } = renderHook(({ state }) => useNukyoStill(state), {
      initialProps: { state: "idle" as const },
    });
    expect(result.current).toBe(false);
    act(() => vi.advanceTimersByTime(NUKYO_MOTION_MS));
    expect(result.current).toBe(true);
    rerender({ state: "thinking" as never });
    expect(result.current).toBe(false);
  });

  it("stays still when the person reduces or turns off animations", () => {
    document.documentElement.dataset.motion = "reduced";
    const { result } = renderHook(() => useNukyoStill("idle"));
    expect(result.current).toBe(true);
  });
});
