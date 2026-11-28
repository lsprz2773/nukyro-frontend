import { within } from "@testing-library/react";

/** Scopes queries to one of the two designs rendered by `ResponsiveView`. */
export function layout(name: "desktop" | "mobile") {
  const element = document.querySelector<HTMLElement>(`[data-layout=${name}]`);
  if (!element) throw new Error(`No ${name} layout rendered`);
  return within(element);
}
