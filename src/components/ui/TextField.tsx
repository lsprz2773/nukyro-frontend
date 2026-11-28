"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";

import { Icon, type IconName } from "@/components/icons/Icon";
import { cn } from "@/lib/cn";

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label: string;
  /** `desktop`: 15 px semibold label, gray border. `mobile`: 16 px bold label, 58 px lilac field. */
  variant: "desktop" | "mobile";
  icon?: IconName;
  /** Element at the right of the label (for example "¿Olvidaste tu contraseña?"). */
  labelAction?: ReactNode;
  /** Element inside the field, on the right (for example the show-password control). */
  trailing?: ReactNode;
  /** Error message. Shown under the field and announced; the border turns orange. */
  error?: string;
}

/**
 * Text field of the access forms. Focus and error follow "Componentes · Nukyro" (Text Field:
 * 2 px blue border on focus, orange border plus a message on error).
 */
export function TextField({
  label,
  variant,
  icon,
  labelAction,
  trailing,
  error,
  id,
  className,
  ...props
}: TextFieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;
  const desktop = variant === "desktop";

  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <div className="flex w-full items-center justify-between">
        <label
          htmlFor={inputId}
          className={
            desktop
              ? "text-[15px] font-semibold text-brand-deep"
              : "text-base leading-[23px] font-bold text-brand-deep"
          }
        >
          {label}
        </label>
        {labelAction}
      </div>
      <div
        className={cn(
          "relative flex w-full items-center bg-white has-[input:focus-visible]:shadow-[inset_0_0_0_1px_#4737ff]",
          desktop
            ? "gap-2.5 rounded-xl border px-4 py-3.5"
            : "h-[58px] rounded-xl border px-12 py-4",
          error
            ? "border-brand-orange"
            : desktop
              ? "border-field has-[input:focus-visible]:border-brand-blue"
              : "border-field-mobile has-[input:focus-visible]:border-brand-blue",
        )}
      >
        {icon && (
          <Icon
            name={icon}
            size={desktop ? 18 : 24}
            className={cn(
              "shrink-0",
              desktop ? "text-brand-stone" : "absolute top-1/2 left-4 -translate-y-1/2 text-icon-muted",
            )}
          />
        )}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "min-w-px flex-1 bg-transparent text-base text-brand-deep outline-none placeholder:text-brand-stone",
            !desktop && "leading-[23px]",
          )}
          {...props}
        />
        {trailing && (
          <div className={desktop ? "shrink-0" : "absolute top-1/2 right-4 -translate-y-1/2"}>
            {trailing}
          </div>
        )}
      </div>
      {error && (
        <p id={errorId} className="flex items-center gap-1.5 text-xs text-brand-deep motion-fade:animate-enter">
          <span aria-hidden="true" className="font-bold text-brand-orange">
            !
          </span>
          {error}
        </p>
      )}
    </div>
  );
}

/** Eye control of the mobile password field. */
export function PasswordToggle({
  visible,
  onToggle,
}: {
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
      aria-pressed={visible}
      className="flex rounded text-icon-muted outline-none hover:text-brand-blue focus-visible:ring-2 focus-visible:ring-brand-blue"
    >
      <Icon name="eye" size={24} />
    </button>
  );
}
