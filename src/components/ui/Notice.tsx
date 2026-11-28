import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

const TONES = {
  info: { box: "bg-tint text-brand-deep", icon: "text-brand-blue" },
  success: { box: "bg-[#e8f6ee] text-[#174d33]", icon: "text-[#1f7a4d]" },
  danger: { box: "bg-[#fdecee] text-[#6b1420]", icon: "text-[#b42335]" },
} as const;

export interface NoticeProps {
  tone: keyof typeof TONES;
  icon: IconName;
  title: string;
  children: ReactNode;
  /** Spins the icon (for the loader). */
  spin?: boolean;
  role?: "alert" | "status";
}

/** "Aviso · …" of the desktop views: 20 px icon, semibold title and 15 px text. */
export function Notice({ tone, icon, title, children, spin, role }: NoticeProps) {
  const colors = TONES[tone];
  return (
    <div
      role={role}
      className={cn("flex w-full items-start gap-3 rounded-xl py-3.5 pr-[18px] pl-4", colors.box)}
    >
      <Icon
        name={icon}
        size={20}
        className={cn("shrink-0", colors.icon, spin && "motion-safe:animate-spin")}
      />
      <div className="flex min-w-px flex-1 flex-col gap-0.5">
        <p className="text-base font-semibold">{title}</p>
        <p className="text-[15px] leading-[22px]">{children}</p>
      </div>
    </div>
  );
}
