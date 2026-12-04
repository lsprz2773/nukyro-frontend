"use client";

import { useEffect, useState } from "react";

import type { NukyoState } from "@/lib/nukyo";
import { useMotionMode } from "@/lib/useMotion";

/** How long Nukyo moves after it appears or changes state (WCAG 2.2.2 allows up to 5 s). */
export const NUKYO_MOTION_MS = 5000;

/**
 * Whether Nukyo shows its still pose: always with "Reducidas" or "Sin animaciones", and after
 * 5 s in each state otherwise, so nothing moves on its own for longer than WCAG 2.2.2 allows.
 * A new state animates again for 5 s.
 */
export function useNukyoStill(state: NukyoState): boolean {
  const mode = useMotionMode();
  const [settled, setSettled] = useState<NukyoState | null>(null);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(state), NUKYO_MOTION_MS);
    return () => clearTimeout(timer);
  }, [state]);
  return mode !== "full" || settled === state;
}
