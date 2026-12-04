/**
 * Development preview of the view states.
 *
 * Several Figma views are one page with several states (for example the six states of the
 * welcome view). Which one shows will be decided by the backend; until then, with
 * `NUKYRO_PREVIEW_ENABLED=true` any state can be opened with `?state=<name>`.
 *
 * TODO(backend): decide whether this preview is removed or kept once real data drives the states
 * (tracked in the "Observaciones" column of docs/figma/views-inventory.md).
 */
export function isPreviewEnabled(): boolean {
  return process.env.NUKYRO_PREVIEW_ENABLED === "true";
}

/** Picks the requested state when the preview is on and the value is valid, else the fallback. */
export function resolvePreviewState<T extends string>(
  requested: string | string[] | undefined,
  allowed: readonly T[],
  fallback: T,
  enabled: boolean = isPreviewEnabled(),
): T {
  if (!enabled) return fallback;
  const value = Array.isArray(requested) ? requested[0] : requested;
  return allowed.find((state) => state === value) ?? fallback;
}
