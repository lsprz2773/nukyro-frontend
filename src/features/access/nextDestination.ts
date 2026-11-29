/**
 * `?next=` of the current page (the protected page the user came from). The Server Action checks
 * it again with `safeRedirectPath`, so any value is safe to send.
 */
export function nextDestination(): string | undefined {
  if (typeof window === "undefined") return undefined;
  return new URLSearchParams(window.location.search).get("next") ?? undefined;
}
