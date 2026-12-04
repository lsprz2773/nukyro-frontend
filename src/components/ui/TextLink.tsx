import Link from "next/link";
import type { ComponentProps } from "react";

import { Icon, type IconName } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

/** Look of the text link, also used by buttons that read as links ("Aviso de privacidad"). */
export const TEXT_LINK =
  "inline-flex items-center gap-2 rounded-lg p-2 text-[15px] font-semibold whitespace-nowrap text-brand-blue outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-blue";

export interface TextLinkProps extends ComponentProps<typeof Link> {
  icon?: IconName;
  /** Where the icon goes: before the text (default) or after it ("Ver desenlace del caso →"). */
  iconPosition?: "start" | "end";
}

/** Desktop text link ("Enlace · …"): 15 px semibold blue, 8 px padding, optional 18 px icon. */
export function TextLink({
  icon,
  iconPosition = "start",
  className,
  children,
  ...props
}: TextLinkProps) {
  const glyph = icon && <Icon name={icon} size={18} className="shrink-0" />;
  return (
    <Link
      className={cn(TEXT_LINK, className)}
      {...props}
    >
      {iconPosition === "start" && glyph}
      {children}
      {iconPosition === "end" && glyph}
    </Link>
  );
}
