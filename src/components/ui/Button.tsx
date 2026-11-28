import Image from "next/image";
import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

/**
 * - `primary`: desktop main action (blue, 17 px semibold).
 * - `gradient`: mobile main action (brand gradient, full width, arrow in a circle).
 *
 * Hover, focus and disabled follow "Componentes · Nukyro" (01 · Button).
 */
export type ButtonVariant = "primary" | "gradient";

const BASE =
  "inline-flex items-center justify-center outline-none transition-colors disabled:cursor-not-allowed aria-disabled:cursor-not-allowed";

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "gap-2.5 rounded-xl bg-brand-blue py-4 pr-6 pl-7 text-[17px] font-semibold text-white hover:bg-[#3425db] focus-visible:shadow-[inset_0_0_0_3px_#202038] disabled:bg-[#e6e6eb] disabled:text-brand-stone",
  gradient:
    "h-12 w-full gap-2.5 rounded-xl bg-brand-gradient px-4 py-2.5 text-base leading-[22px] font-bold text-white hover:brightness-110 focus-visible:shadow-[0_0_0_3px_#202038] disabled:bg-none disabled:bg-[#e6e6eb] disabled:text-brand-stone",
};

export function buttonClasses(variant: ButtonVariant, className?: string): string {
  return cn(BASE, VARIANTS[variant], className);
}

function ButtonContent({ variant, children }: { variant: ButtonVariant; children: ReactNode }) {
  if (variant === "gradient") {
    return (
      <>
        <span className="min-w-px flex-1 text-center">{children}</span>
        <Image src="/images/arrow-circle.png" alt="" width={28} height={28} className="shrink-0" />
      </>
    );
  }
  return (
    <>
      {children}
      <Icon name="arrow-right" size={20} />
    </>
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  /** Shows the trailing arrow of the design. Defaults to true. */
  withArrow?: boolean;
}

export function Button({
  variant = "primary",
  withArrow = true,
  className,
  children,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button type={type} className={buttonClasses(variant, className)} {...props}>
      {withArrow ? <ButtonContent variant={variant}>{children}</ButtonContent> : children}
    </button>
  );
}

export interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
  withArrow?: boolean;
}

export function ButtonLink({
  variant = "primary",
  withArrow = true,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, className)} {...props}>
      {withArrow ? <ButtonContent variant={variant}>{children}</ButtonContent> : children}
    </Link>
  );
}
