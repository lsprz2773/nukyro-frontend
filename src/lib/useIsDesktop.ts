"use client";

import { useSyncExternalStore } from "react";

/** Same breakpoint as `ResponsiveView` (Tailwind `lg`, 1024 px). */
export const DESKTOP_QUERY = "(min-width: 1024px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * Whether the desktop design is on screen. Used for overlays (dialogs) that must exist once, not
 * once per layout. On the server it answers `false` (mobile first).
 */
export function useIsDesktop(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(DESKTOP_QUERY).matches,
    () => false,
  );
}
