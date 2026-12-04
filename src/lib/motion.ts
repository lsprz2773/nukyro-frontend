/**
 * Animation preference of the person ("Animaciones" in the user menu).
 *
 * - `system` (default): full motion, or reduced when the OS asks to reduce motion.
 * - `reduced`: fades and colour changes only; nothing moves or scales; Nukyo stays still.
 * - `none`: everything changes at once.
 *
 * The choice is kept in localStorage and applied as `data-motion` on <html> (`full`, `reduced` or
 * `none`), which the `motion-ok:` and `motion-fade:` variants and Nukyo read.
 * TODO(backend): keep the preference in the profile too.
 */

export const MOTION_PREFERENCES = ["system", "reduced", "none"] as const;
export type MotionPreference = (typeof MOTION_PREFERENCES)[number];
export type MotionMode = "full" | "reduced" | "none";

export const MOTION_STORAGE_KEY = "nukyro-motion";
export const MOTION_EVENT = "nukyro:motion";

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

export function isMotionPreference(value: unknown): value is MotionPreference {
  return MOTION_PREFERENCES.includes(value as MotionPreference);
}

export function resolveMotion(preference: MotionPreference, systemReduces: boolean): MotionMode {
  if (preference === "none") return "none";
  if (preference === "reduced" || systemReduces) return "reduced";
  return "full";
}

export function readMotionPreference(): MotionPreference {
  try {
    const stored = window.localStorage.getItem(MOTION_STORAGE_KEY);
    return isMotionPreference(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

/** Saves the preference and applies it to <html>. */
export function setMotionPreference(preference: MotionPreference): void {
  try {
    if (preference === "system") window.localStorage.removeItem(MOTION_STORAGE_KEY);
    else window.localStorage.setItem(MOTION_STORAGE_KEY, preference);
  } catch {
    // Private mode: the choice lasts until the page is reloaded.
  }
  applyMotion(preference);
}

export function applyMotion(preference: MotionPreference): void {
  const root = document.documentElement;
  const reduces = window.matchMedia?.(REDUCE_QUERY).matches ?? false;
  root.dataset.motion = resolveMotion(preference, reduces);
  root.dataset.motionPreference = preference;
  window.dispatchEvent(new Event(MOTION_EVENT));
}

/**
 * Inline script for <head>: applies the stored preference before the first paint (so nothing
 * moves for an instant) and follows the OS setting while the preference is `system`.
 */
export const MOTION_INIT_SCRIPT = `(function(){try{var k=${JSON.stringify(MOTION_STORAGE_KEY)},q=window.matchMedia(${JSON.stringify(REDUCE_QUERY)}),r=document.documentElement;function a(){var p=localStorage.getItem(k);if(p!=="reduced"&&p!=="none")p="system";r.dataset.motion=p==="none"?"none":p==="reduced"||q.matches?"reduced":"full";r.dataset.motionPreference=p;}a();q.addEventListener("change",function(){a();window.dispatchEvent(new Event(${JSON.stringify(MOTION_EVENT)}));});}catch(e){}})();`;
