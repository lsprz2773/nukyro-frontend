import Link from "next/link";
import type { ReactNode } from "react";

import { ROUTES } from "@/lib/routes";

import { MobileMenu } from "./MobileMenu";

/**
 * "Navigation tag": dark bar at the top of the mobile views. Figma has no menu here; the menu
 * button on the right gives mobile the sections of the desktop rail and the animation setting.
 */
export function NavigationTag({ children }: { children: ReactNode }) {
  return (
    <nav aria-label="Navegación principal" className="flex items-center gap-3 rounded-2xl bg-ink py-3 pr-3 pl-4">
      <Link
        href={ROUTES.welcome}
        className="shrink-0 text-xl leading-7 font-bold text-white outline-none focus-visible:ring-2 focus-visible:ring-lilac"
      >
        Nukyro
      </Link>
      <div className="min-w-0 flex-1 truncate text-right text-sm leading-5 text-lilac">{children}</div>
      <MobileMenu />
    </nav>
  );
}
