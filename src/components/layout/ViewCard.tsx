import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * The card is 15 % wider than in Figma (920 → 1056 px, 640 → 736 px), as asked after reviewing the
 * views on wide screens; it still fits the 1440 px frame next to the rail.
 */
const WIDTH_FACTOR = 1.15;

/** "Tarjeta centrada" of the desktop views: white, 24 px radius, items centered with 20 px gaps. */
export function ViewCard({
  width,
  className,
  children,
}: {
  /** Width in px from Figma (920 for most views, 640 for access). */
  width: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      style={{ width: Math.round((width * WIDTH_FACTOR) / 8) * 8 }}
      className={cn(
        "flex max-w-full flex-col items-center gap-5 rounded-3xl border border-line bg-white px-14 pt-7 pb-8",
        className,
      )}
    >
      {children}
    </section>
  );
}

/** Card of the mobile views: white, lilac border, 16 px radius and padding. */
export function MobileCard({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <section
      className={cn(
        "flex w-full flex-col items-start gap-3 rounded-2xl border border-brand-pale bg-white p-4",
        className,
      )}
    >
      {children}
    </section>
  );
}

/** Heading block of the mobile views: eyebrow, 32 px title (use <Highlight> for the gradient word) and subtitle. */
export function MobileHeading({
  eyebrow,
  eyebrowClassName = "font-sans",
  title,
  subtitle,
}: {
  /** Small line above the title; some views have none. */
  eyebrow?: string;
  /** Figma uses Inter in some views and Space Grotesk in others for the eyebrow. */
  eyebrowClassName?: string;
  title: ReactNode;
  subtitle?: ReactNode;
}) {
  return (
    <header className="flex w-full flex-col gap-2">
      {eyebrow && (
        <p className={cn("text-xs leading-[17px] font-bold text-brand-blue", eyebrowClassName)}>
          {eyebrow}
        </p>
      )}
      <h1 className="gradient-text-host font-display text-[32px] leading-10 font-bold text-brand-deep">
        {title}
      </h1>
      {subtitle && <p className="text-base leading-[23px] text-brand-stone">{subtitle}</p>}
    </header>
  );
}
