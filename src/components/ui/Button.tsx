import Image from "next/image";
import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

import { Icon, type IconName } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

/**
 * - `primary`: desktop main action (blue, 17 px semibold, icon after the text).
 * - `outline`: desktop secondary action (1.5 px blue border, icon before the text).
 * - `gradient`: mobile main action (brand gradient, full width, arrow in a circle).
 * - `soft`: mobile secondary action (pale lilac, full width).
 *
 * Hover, focus and disabled follow "Componentes · Nukyro" (01 · Button).
 */
export type ButtonVariant = "primary" | "outline" | "gradient" | "soft";

const BASE =
  "inline-flex items-center justify-center outline-none transition-[color,background-color,border-color,box-shadow,filter,scale] duration-150 motion-ok:enabled:active:scale-[0.98] disabled:cursor-not-allowed aria-disabled:cursor-not-allowed";

const FOCUS_RING = "focus-visible:shadow-[inset_0_0_0_3px_#202038]";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: `gap-2.5 rounded-xl bg-brand-blue py-4 pr-6 pl-7 text-[17px] font-semibold text-white hover:bg-[#3425db] ${FOCUS_RING} disabled:bg-disabled disabled:text-brand-stone`,
  outline: `gap-2 rounded-xl border-[1.5px] border-brand-blue bg-white py-[15px] pr-6 pl-5 text-base font-semibold text-brand-blue hover:bg-soft ${FOCUS_RING} disabled:border-disabled disabled:bg-disabled disabled:text-brand-stone`,
  gradient: `h-12 w-full gap-2.5 rounded-xl bg-brand-gradient px-4 py-2.5 text-base leading-[22px] font-bold text-white hover:brightness-110 ${FOCUS_RING} disabled:bg-none disabled:bg-disabled disabled:text-brand-stone`,
  soft: `h-12 w-full rounded-lg bg-soft px-4 py-2.5 text-center text-base leading-[22px] font-bold text-brand-deep hover:bg-brand-pale/60 ${FOCUS_RING} disabled:bg-disabled disabled:text-brand-stone`,
};

/** Icon each variant shows by default. `gradient` uses the arrow-in-a-circle image instead. */
const DEFAULT_ICON: Record<ButtonVariant, IconName | null> = {
  primary: "arrow-right",
  outline: "arrow-right",
  gradient: null,
  soft: null,
};

export function buttonClasses(variant: ButtonVariant, className?: string): string {
  return cn(BASE, VARIANTS[variant], className);
}

interface ContentProps {
  variant: ButtonVariant;
  icon: IconName | null | undefined;
  iconClassName?: string;
  children: ReactNode;
}

function ButtonContent({ variant, icon, iconClassName, children }: ContentProps) {
  const name = icon === undefined ? DEFAULT_ICON[variant] : icon;
  const glyph = name && (
    <Icon name={name} size={20} className={cn("shrink-0", iconClassName)} />
  );
  switch (variant) {
    case "gradient":
      return (
        <>
          <span className="min-w-px flex-1 text-center">{children}</span>
          {icon !== null && (
            <Image src="/images/arrow-circle.png" alt="" width={28} height={28} className="shrink-0" />
          )}
        </>
      );
    case "soft":
      return <span className="min-w-px flex-1">{children}</span>;
    case "outline":
      return (
        <>
          {glyph}
          {children}
        </>
      );
    default:
      return (
        <>
          {children}
          {glyph}
        </>
      );
  }
}

interface SharedProps {
  variant?: ButtonVariant;
  /** Icon of the design. `null` hides it; without the prop the variant default is used. */
  icon?: IconName | null;
  iconClassName?: string;
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & SharedProps;

export function Button({
  variant = "primary",
  icon,
  iconClassName,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClasses(variant, className)} {...props}>
      <ButtonContent variant={variant} icon={icon} iconClassName={iconClassName}>
        {children}
      </ButtonContent>
    </button>
  );
}

export type ButtonLinkProps = ComponentProps<typeof Link> & SharedProps;

export function ButtonLink({
  variant = "primary",
  icon,
  iconClassName,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, className)} {...props}>
      <ButtonContent variant={variant} icon={icon} iconClassName={iconClassName}>
        {children}
      </ButtonContent>
    </Link>
  );
}
