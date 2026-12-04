import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { NukyoState } from "@/lib/nukyo";

import { NUKYO_REACTION_MS, useNukyoMotion } from "./useNukyoMotion";

describe("useNukyoMotion", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    delete document.documentElement.dataset.motion;
  });

  const render = (state: NukyoState) =>
    renderHook(({ state: current }) => useNukyoMotion(current), { initialProps: { state } });

  it("rests in idle, in a loop, with the eyes following the pointer", () => {
    const { result } = render("idle");
    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current).toEqual({ state: "idle", still: false, followPointer: true });
  });

  it("plays a reaction and goes back to idle in a loop", () => {
    const { result } = render("alert");
    expect(result.current).toEqual({ state: "alert", still: false, followPointer: false });
    act(() => vi.advanceTimersByTime(NUKYO_REACTION_MS));
    expect(result.current).toEqual({ state: "idle", still: false, followPointer: true });
  });

  it("plays again when the view asks for another reaction", () => {
    const { result, rerender } = render("wide");
    act(() => vi.advanceTimersByTime(NUKYO_REACTION_MS));
    expect(result.current.state).toBe("idle");
    rerender({ state: "wink" });
    expect(result.current.state).toBe("wink");
    act(() => vi.advanceTimersByTime(NUKYO_REACTION_MS - 1));
    expect(result.current.state).toBe("wink");
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.state).toBe("idle");
  });

  it("keeps thinking while the view is waiting", () => {
    const { result, rerender } = render("thinking");
    act(() => vi.advanceTimersByTime(60_000));
    expect(result.current.state).toBe("thinking");
    rerender({ state: "wink" });
    expect(result.current.state).toBe("wink");
  });

  it("shows the still pose and does not follow the pointer with reduced animations", () => {
    document.documentElement.dataset.motion = "reduced";
    const { result } = render("idle");
    expect(result.current).toEqual({ state: "idle", still: true, followPointer: false });
  });
});
