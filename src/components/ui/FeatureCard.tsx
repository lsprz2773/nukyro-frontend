import type { ReactNode } from "react";

import { Icon, type IconName } from "@/components/icons/Icon";

/**
 * "Tarjeta · …" of the desktop cards: soft background, 40 px white icon box, semibold title and
 * 15 px text. Used in a row with `flex-1` siblings.
 */
export function FeatureCard({
  icon,
  badge,
  title,
  children,
}: {
  icon?: IconName;
  /** Content of the icon box when it is not an icon (for example a number). */
  badge?: ReactNode;
  title: string;
  children: ReactNode;
}) {
  return (
    <li className="flex min-w-px flex-1 flex-col items-start gap-2 self-start rounded-[14px] bg-page p-[18px]">
      <span className="flex size-10 items-center justify-center rounded-[10px] border border-line bg-white text-brand-blue">
        {icon ? <Icon name={icon} size={20} /> : badge}
      </span>
      <span className="text-base font-semibold text-brand-deep">{title}</span>
      <span className="text-[15px] leading-[22px] text-body">{children}</span>
    </li>
  );
}
