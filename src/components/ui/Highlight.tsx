import type { ReactNode } from "react";

/**
 * Word painted with the brand gradient of its heading (the heading needs `gradient-text-host`).
 * The gradient spans the whole heading, as in Figma.
 */
export function Highlight({ children }: { children: ReactNode }) {
  return <span className="text-transparent">{children}</span>;
}
