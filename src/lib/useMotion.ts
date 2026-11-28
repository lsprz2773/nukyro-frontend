"use client";

import { useSyncExternalStore } from "react";

import {
  MOTION_EVENT,
  isMotionPreference,
  setMotionPreference,
  type MotionMode,
  type MotionPreference,
} from "./motion";

function subscribe(onChange: () => void) {
  window.addEventListener(MOTION_EVENT, onChange);
  return () => window.removeEventListener(MOTION_EVENT, onChange);
}

function modeSnapshot(): MotionMode {
  const mode = document.documentElement.dataset.motion;
  return mode === "reduced" || mode === "none" ? mode : "full";
}

function preferenceSnapshot(): MotionPreference {
  const preference = document.documentElement.dataset.motionPreference;
  return isMotionPreference(preference) ? preference : "system";
}

/** Motion the page uses now (`full`, `reduced` or `none`). The server renders `full`. */
export function useMotionMode(): MotionMode {
  return useSyncExternalStore(subscribe, modeSnapshot, (): MotionMode => "full");
}

/** The person's choice and a setter that saves and applies it. */
export function useMotionPreference(): [MotionPreference, (value: MotionPreference) => void] {
  const preference = useSyncExternalStore(
    subscribe,
    preferenceSnapshot,
    (): MotionPreference => "system",
  );
  return [preference, setMotionPreference];
}
