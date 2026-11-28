import Link from "next/link";
import type { ComponentProps } from "react";

import { Icon, type IconName } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

export interface TextLinkProps extends ComponentProps<typeof Link> {
  icon?: IconName;
}

/** Desktop text link ("Enlace · …"): 15 px semibold blue, 8 px padding, optional 18 px icon. */
export function TextLink({ icon, className, children, ...props }: TextLinkProps) {
  return (
    <Link
      className={cn(
        "inline-flex items-center gap-2 rounded-lg p-2 text-[15px] font-semibold whitespace-nowrap text-brand-blue outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-blue",
        className,
      )}
      {...props}
    >
      {icon && <Icon name={icon} size={18} className="shrink-0" />}
      {children}
    </Link>
  );
}
