"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";

import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /**
   * `desktop`: 24 px box, gray 2 px border, blue box with a white check when marked.
   * `mobile`: the ☐ / ☑ glyphs of the mobile design (24 px, bold, blue).
   */
  variant: "desktop" | "mobile";
  children: ReactNode;
}

/**
 * Checkbox with a native input underneath (keyboard and screen readers work as usual). The
 * visible box is drawn to match Figma ("Casilla · sin marcar" / "Casilla · marcada").
 */
export function Checkbox({ variant, children, checked, className, id, ...props }: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const desktop = variant === "desktop";

  return (
    <div
      className={cn(
        "relative flex w-full items-center",
        desktop ? "gap-3 py-1" : "gap-2",
        className,
      )}
    >
      <input
        id={inputId}
        type="checkbox"
        checked={checked}
        className="peer absolute size-6 cursor-pointer opacity-0"
        {...props}
      />
      {desktop ? (
        <span
          aria-hidden="true"
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-md peer-focus-visible:ring-2 peer-focus-visible:ring-brand-blue peer-focus-visible:ring-offset-2",
            checked ? "bg-brand-blue text-white" : "border-2 border-field bg-white",
          )}
        >
          {checked && <Icon name="check" size={16} />}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="flex h-8 w-9 shrink-0 items-center rounded-xl text-2xl font-bold text-brand-blue peer-focus-visible:ring-2 peer-focus-visible:ring-brand-blue"
        >
          {checked ? "☑" : "☐"}
        </span>
      )}
      <label htmlFor={inputId} className="min-w-px flex-1 cursor-pointer">
        {children}
      </label>
    </div>
  );
}
