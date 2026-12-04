"use client";

import { useEffect, useState } from "react";

import type { NukyoState } from "@/lib/nukyo";
import { useMotionMode } from "@/lib/useMotion";

/**
 * How Nukyo moves on screen:
 * - `idle` is its resting state: it breathes in a loop and its eyes follow the pointer.
 * - Waiting states (`thinking`, while something is saved or sent) last as long as the view asks.
 * - Every other state (a chosen option, a warning, an error, a finished step…) plays for
 *   `NUKYO_REACTION_MS` and then Nukyo goes back to idle in a loop. It plays again only when the
 *   view asks for another state.
 *
 * With "Reducidas" or "Sin animaciones" (or the system's reduced motion) Nukyo shows the still
 * pose of the state instead: that setting, always at hand in the menu, is how the loop is paused.
 */

/** How long a reaction plays before Nukyo goes back to idle. */
export const NUKYO_REACTION_MS = 2400;

/** States that last while the view keeps asking for them. */
const HELD: ReadonlySet<NukyoState> = new Set<NukyoState>(["idle", "thinking"]);

export function isHeldState(state: NukyoState): boolean {
  return HELD.has(state);
}

export interface NukyoMotion {
  /** State to draw now. */
  state: NukyoState;
  /** Show the still pose (reduced motion). */
  still: boolean;
  /** The eyes follow the pointer (only while idle). */
  followPointer: boolean;
}

export function useNukyoMotion(requested: NukyoState): NukyoMotion {
  const mode = useMotionMode();
  // The reaction that already played and went back to idle.
  const [played, setPlayed] = useState<NukyoState | null>(null);

  useEffect(() => {
    if (isHeldState(requested)) return;
    const timer = setTimeout(() => setPlayed(requested), NUKYO_REACTION_MS);
    return () => clearTimeout(timer);
  }, [requested]);

  const state: NukyoState = !isHeldState(requested) && played === requested ? "idle" : requested;
  const animated = mode === "full";
  return { state, still: !animated, followPointer: animated && state === "idle" };
}
