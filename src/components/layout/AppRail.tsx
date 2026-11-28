import Link from "next/link";

import { Icon, type IconName } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";
import { ROUTES } from "@/lib/routes";

export type RailItemId = "home" | "case" | "context" | "progress" | "help";

interface RailItem {
  label: string;
  icon: IconName;
  href?: string;
}

const RAIL_ITEMS: Record<RailItemId, RailItem> = {
  home: { label: "Inicio", icon: "home", href: ROUTES.welcome },
  case: { label: "Caso", icon: "case", href: ROUTES.caseIntro },
  context: { label: "Contexto", icon: "image" },
  progress: { label: "Progreso", icon: "chart", href: ROUTES.summary },
  help: { label: "Ayuda", icon: "help", href: ROUTES.instructions },
};

export const DEFAULT_RAIL: RailItemId[] = ["home", "case", "progress", "help"];

export interface AppRailProps {
  /** Items in order. Defaults to Inicio, Caso, Progreso and Ayuda. */
  items?: RailItemId[];
  active?: RailItemId;
  /** Called when an item without a route is pressed (for example "Contexto"). */
  onAction?: (id: RailItemId) => void;
}

/** "NavBar · Riel lateral": dark 88 px rail of the desktop views. */
export function AppRail({ items = DEFAULT_RAIL, active, onAction }: AppRailProps) {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-y-0 left-0 z-20 flex w-[88px] flex-col items-center gap-2 bg-ink px-3 py-6"
    >
      <Link
        href={ROUTES.welcome}
        aria-label="Nukyro, inicio"
        className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-blue font-display text-[22px] font-bold text-white outline-none focus-visible:ring-2 focus-visible:ring-rail-accent"
      >
        N
      </Link>
      <div className="h-5 w-2.5 shrink-0" />
      <ul className="flex flex-col items-center gap-2">
        {items.map((id) => {
          const item = RAIL_ITEMS[id];
          const isActive = id === active;
          const className = cn(
            "flex w-16 flex-col items-center gap-1.5 rounded-xl py-2.5 text-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-rail-accent",
            isActive
              ? "bg-rail-active font-semibold text-white"
              : "font-medium text-rail-muted hover:bg-rail-active/60 hover:text-white",
          );
          const content = (
            <>
              <Icon
                name={item.icon}
                size={22}
                className={isActive ? "text-rail-accent" : "text-rail-muted"}
              />
              {item.label}
            </>
          );
          return (
            <li key={id}>
              {item.href ? (
                <Link
                  href={item.href}
                  className={className}
                  aria-current={isActive ? "page" : undefined}
                >
                  {content}
                </Link>
              ) : (
                <button
                  type="button"
                  className={className}
                  aria-pressed={isActive}
                  onClick={() => onAction?.(id)}
                >
                  {content}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <div className="min-h-px w-2.5 flex-1" />
      <button
        type="button"
        aria-label="Menú de usuario"
        className="flex size-11 shrink-0 items-center justify-center rounded-[22px] bg-rail-active text-white outline-none focus-visible:ring-2 focus-visible:ring-rail-accent"
      >
        <Icon name="user" size={20} />
      </button>
    </nav>
  );
}
