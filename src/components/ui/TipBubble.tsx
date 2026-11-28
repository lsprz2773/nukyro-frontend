import type { ReactNode } from "react";

import { Icon } from "@/components/icons/Icon";

/** "Burbuja de Nukyo · consejo" of the desktop views. */
export function TipBubble({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2.5 rounded-[18px] bg-tint py-3 pr-[18px] pl-4 text-[15px] leading-[22px] font-medium text-brand-deep">
      <Icon name="bulb" size={18} className="shrink-0 text-brand-blue" />
      <span>{children}</span>
    </p>
  );
}
