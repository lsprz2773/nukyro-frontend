import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

const TONES = {
  success: "bg-[#e8f6ee] text-[#1f7a4d]",
  warning: "bg-[#fff4dc] text-[#8a5a00]",
  info: "bg-tint text-brand-blue",
} as const;

export type StatusBadgeTone = keyof typeof TONES;

/** "Etiqueta · …" of the desktop views: 14 px icon and 13 px semibold text on a tinted pill. */
export function StatusBadge({
  tone,
  icon,
  className,
  children,
}: {
  tone: StatusBadgeTone;
  icon: IconName;
  className?: string;
  children: ReactNode;
}) {
  return (
    <p
      className={cn(
        "flex w-fit items-center gap-1.5 rounded-[14px] py-[5px] pr-2.5 pl-2 text-[13px] font-semibold",
        TONES[tone],
        className,
      )}
    >
      <Icon name={icon} size={14} className="shrink-0" />
      {children}
    </p>
  );
}
