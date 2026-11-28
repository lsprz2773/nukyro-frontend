import type { ReactNode } from "react";

/**
 * Each Figma view has its own desktop (1440) and mobile (390) design, with different layouts.
 * Both are rendered and CSS shows one: desktop from 1024 px, mobile below.
 */
export function ResponsiveView({ desktop, mobile }: { desktop: ReactNode; mobile: ReactNode }) {
  return (
    <>
      <div className="hidden lg:block" data-layout="desktop">
        {desktop}
      </div>
      <div className="lg:hidden" data-layout="mobile">
        {mobile}
      </div>
    </>
  );
}
