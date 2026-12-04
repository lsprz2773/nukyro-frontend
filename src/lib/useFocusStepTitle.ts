"use client";

import { useEffect, useRef } from "react";

/** Attribute that marks the title of a step (a question, a situation, a screen of a flow). */
export const STEP_TITLE = { "data-step-title": "", tabIndex: -1 } as const;

/**
 * Moves the focus to the visible step title whenever `key` changes, but not on the first render.
 * After "Siguiente" the new content starts above the button, so the focus goes there and screen
 * readers read the new title (WCAG 2.4.3).
 *
 * Both layouts are in the page: the title of the hidden one is skipped.
 */
export function useFocusStepTitle(key: unknown): void {
  // Compare with the last key instead of a "first render" flag: React runs effects twice in
  // development, and a flag would move the focus on mount.
  const last = useRef(key);
  useEffect(() => {
    if (Object.is(last.current, key)) return;
    last.current = key;
    const titles = document.querySelectorAll<HTMLElement>("[data-step-title]");
    const visible = [...titles].find((title) => title.checkVisibility?.() ?? true);
    visible?.focus();
  }, [key]);
}
