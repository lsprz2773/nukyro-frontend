"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** id of the element that names the dialog (its title). */
  labelledBy: string;
  /**
   * `desktop`: dark veil rgba(20, 20, 40, 0.45) over the whole screen ("Ventana" frames).
   * `mobile`: #202038 at 38 % ("Fondo atenuado").
   * `drawer`: full-height panel on the right over rgba(20, 20, 40, 0.35) ("Panel lateral").
   * `drawer-left`: same panel next to the side rail (88 px from the left edge).
   */
  variant: "desktop" | "mobile" | "drawer" | "drawer-left";
  className?: string;
  children: ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Modal window of the views ("Ventanas emergentes" in the inventory). Escape and the veil
 * close it, focus stays inside while it is open and goes back to the trigger when it closes.
 */
export function Modal({ open, onClose, labelledBy, variant, className, children }: ModalProps) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);

  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const trigger = document.activeElement as HTMLElement | null;
    const node = panel.current;
    // Focus the window itself: screen readers announce its title and no control looks pre-selected.
    node?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        close.current();
        return;
      }
      if (event.key !== "Tab" || !node) return;
      const items = [...node.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === node)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
      trigger?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  const drawer = variant === "drawer" || variant === "drawer-left";
  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex",
        variant === "drawer" && "justify-end",
        variant === "drawer-left" && "justify-start pl-[88px]",
        !drawer && "items-center justify-center p-4",
      )}
    >
      <div
        aria-hidden="true"
        data-testid="modal-veil"
        onClick={onClose}
        className={cn(
          "absolute inset-0",
          variant === "desktop" && "bg-[rgba(20,20,40,0.45)]",
          variant === "mobile" && "bg-brand-deep/38",
          drawer && "bg-[rgba(20,20,40,0.35)]",
        )}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={cn(
          "relative overflow-y-auto outline-none",
          drawer ? "h-full" : "max-h-full",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
