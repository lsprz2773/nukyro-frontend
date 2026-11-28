"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { NukyoState } from "../engine/states";

export interface TrackOptions {
  /** State while the task runs. Defaults to "thinking". */
  pending?: NukyoState;
  /** State when the task resolves. Defaults to "wink". */
  success?: NukyoState;
  /** State when the task rejects. Defaults to "exclaim". */
  error?: NukyoState;
  /** State to return to afterwards. Defaults to "idle". */
  settle?: NukyoState;
  /** How long the success/error state stays before settling (ms). Defaults to 2000. */
  settleAfterMs?: number;
}

/**
 * Small state helper for <Nukyo />.
 *
 * ```tsx
 * const nukyo = useNukyo();
 * <Nukyo state={nukyo.state} />
 * await nukyo.track(fetchAnswer()); // thinking -> wink | exclaim -> idle
 * ```
 */
export function useNukyo(initial: NukyoState = "idle") {
  const [state, setStateValue] = useState<NukyoState>(initial);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Each call gets a token; a newer call cancels the follow-ups of older ones.
  const token = useRef(0);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(() => clearTimer, []);

  const setState = useCallback((next: NukyoState) => {
    token.current++;
    clearTimer();
    setStateValue(next);
  }, []);

  /** Shows `next` for `ms` milliseconds, then goes to `then`. */
  const flash = useCallback((next: NukyoState, ms = 2000, then: NukyoState = "idle") => {
    const mine = ++token.current;
    clearTimer();
    setStateValue(next);
    timer.current = setTimeout(() => {
      if (token.current === mine) setStateValue(then);
    }, ms);
  }, []);

  /** Reflects an async task: pending while it runs, then success or error, then settle. */
  const track = useCallback(
    async <T>(task: Promise<T> | (() => Promise<T>), options: TrackOptions = {}): Promise<T> => {
      const {
        pending = "thinking",
        success = "wink",
        error = "exclaim",
        settle = "idle",
        settleAfterMs = 2000,
      } = options;
      const mine = ++token.current;
      clearTimer();
      setStateValue(pending);
      const finish = (result: NukyoState) => {
        if (token.current !== mine) return;
        setStateValue(result);
        timer.current = setTimeout(() => {
          if (token.current === mine) setStateValue(settle);
        }, settleAfterMs);
      };
      try {
        const value = await (typeof task === "function" ? task() : task);
        finish(success);
        return value;
      } catch (reason) {
        finish(error);
        throw reason;
      }
    },
    [],
  );

  return { state, setState, flash, track };
}
