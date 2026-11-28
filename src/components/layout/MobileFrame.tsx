import type { ReactNode } from "react";

import { NavigationTag } from "./NavigationTag";
import { MAIN_ID, SkipLink } from "./SkipLink";

export interface MobileFrameProps {
  /** Text on the right of the dark navigation tag ("Simulación educativa", a breadcrumb...). */
  navigation: ReactNode;
  children: ReactNode;
}

/** Mobile layout of the views (390 × 844 frames): lilac gradient, 16 px padding and 16 px gaps. */
export function MobileFrame({ navigation, children }: MobileFrameProps) {
  return (
    <div className="min-h-screen bg-mobile-page">
      <SkipLink target={MAIN_ID.mobile} />
      <div className="mx-auto flex w-full max-w-[600px] flex-col gap-4 p-4">
        <NavigationTag>{navigation}</NavigationTag>
        <main id={MAIN_ID.mobile} tabIndex={-1} className="flex flex-col gap-4 outline-none">{children}</main>
      </div>
    </div>
  );
}
