import type { ReactNode } from "react";

import { AppRail, type AppRailProps } from "./AppRail";
import { MAIN_ID, SkipLink } from "./SkipLink";

export interface DesktopFrameProps {
  rail?: AppRailProps;
  /** Small uppercase line above the title ("BIENVENIDO A NUKYRO"). */
  eyebrow: string;
  title: string;
  /** Right side of the header: a link, the stage progress... */
  aside?: ReactNode;
  children: ReactNode;
}

/**
 * Desktop layout of the redesigned views (1440 px frames): side rail, 88 px page header and the
 * content centered in the remaining width.
 */
export function DesktopFrame({ rail, eyebrow, title, aside, children }: DesktopFrameProps) {
  return (
    <div className="min-h-screen bg-page">
      <SkipLink target={MAIN_ID.desktop} />
      <AppRail {...rail} />
      <div className="pl-[88px]">
        <header className="flex h-[88px] items-center justify-between px-14">
          <div className="flex flex-col gap-0.5 whitespace-nowrap">
            <p className="text-xs font-semibold tracking-[0.96px] text-brand-blue">{eyebrow}</p>
            <h1 className="font-display text-2xl leading-[30px] font-bold text-brand-deep">
              {title}
            </h1>
          </div>
          {aside}
        </header>
        <main id={MAIN_ID.desktop} tabIndex={-1} className="flex justify-center px-14 pt-2 pb-12 outline-none">{children}</main>
      </div>
    </div>
  );
}
