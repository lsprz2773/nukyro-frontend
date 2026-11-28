import Link from "next/link";
import type { ReactNode } from "react";

import { ROUTES } from "@/lib/routes";

/** "Navigation tag": dark bar at the top of the mobile views. */
export function NavigationTag({ children }: { children: ReactNode }) {
  return (
    <nav aria-label="Navegación principal" className="flex items-center gap-3 rounded-2xl bg-ink p-4">
      <Link
        href={ROUTES.welcome}
        className="w-[120px] shrink-0 text-xl leading-7 font-bold text-white outline-none focus-visible:ring-2 focus-visible:ring-lilac"
      >
        Nukyro
      </Link>
      {/* Figma indents this text with three spaces (≈12 px). */}
      <div className="min-w-0 flex-1 pl-3 text-sm leading-5 text-lilac">{children}</div>
    </nav>
  );
}
