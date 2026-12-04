import type { ReactNode } from "react";

import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

/** "Burbuja de Nukyo · consejo" of the desktop views. */
export function TipBubble({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "flex items-center gap-2.5 rounded-[18px] bg-tint py-3 pr-[18px] pl-4 text-[15px] leading-[22px] font-medium text-brand-deep",
        className,
      )}
    >
      <Icon name="bulb" size={18} className="shrink-0 text-brand-blue" />
      <span>{children}</span>
    </p>
  );
}
