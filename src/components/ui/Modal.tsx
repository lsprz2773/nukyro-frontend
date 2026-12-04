"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/cn";
import { useMotionMode } from "@/lib/useMotion";

/** Length of the leave animation (`--animate-leave`). */
const LEAVE_MS = 150;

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
/**
 * Makes everything outside the window inert (WCAG 1.3.1 / 2.4.3): screen readers do not read the
 * page behind it and nothing there can be focused or clicked. Walks from the window up to <body>
 * and marks the siblings at every level; returns them so they can be released.
 */
function makeBackgroundInert(root: HTMLElement | null): HTMLElement[] {
  const marked: HTMLElement[] = [];
  let node: HTMLElement | null = root;
  while (node && node !== document.body) {
    const parent: HTMLElement | null = node.parentElement;
    if (!parent) break;
    for (const sibling of parent.children) {
      if (sibling === node || !(sibling instanceof HTMLElement) || sibling.hasAttribute("inert")) continue;
      sibling.setAttribute("inert", "");
      marked.push(sibling);
    }
    node = parent;
  }
  return marked;
}

export function Modal({ open, onClose, labelledBy, variant, className, children }: ModalProps) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);

  useEffect(() => {
    close.current = onClose;
  });

  // Keep the window on screen while it plays its leave animation ("Sin animaciones": no wait).
  const mode = useMotionMode();
  const [wasOpen, setWasOpen] = useState(open);
  const [leaving, setLeaving] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    setLeaving(!open && mode !== "none");
  }
  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => setLeaving(false), LEAVE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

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
    const background = makeBackgroundInert(node?.parentElement ?? null);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = overflow;
      // The trigger can only take the focus back once the page is no longer inert.
      background.forEach((element) => element.removeAttribute("inert"));
      trigger?.focus?.();
    };
  }, [open]);

  if (!open && !leaving) return null;

  const drawer = variant === "drawer" || variant === "drawer-left";
  const motion = leaving ? "motion-fade:animate-leave" : "motion-fade:animate-enter";
  return (
    <div
      className={cn(
        "fixed inset-0 z-50 flex",
        leaving && "pointer-events-none",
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
          motion,
          variant === "desktop" && "bg-[rgba(20,20,40,0.45)]",
          variant === "mobile" && "bg-brand-deep/38",
          drawer && "bg-[rgba(20,20,40,0.35)]",
        )}
      />
      <div
        ref={panel}
        // While it leaves, it is no longer a dialog for assistive technology and takes no input.
        role={leaving ? undefined : "dialog"}
        aria-modal={leaving ? undefined : "true"}
        aria-labelledby={leaving ? undefined : labelledBy}
        aria-hidden={leaving || undefined}
        inert={leaving || undefined}
        tabIndex={-1}
        className={cn(
          "relative overflow-y-auto outline-none",
          motion,
          variant === "drawer" && "motion-ok:[--enter-x:24px] motion-fade:[animation-duration:250ms]",
          variant === "drawer-left" && "motion-ok:[--enter-x:-24px] motion-fade:[animation-duration:250ms]",
          !drawer && "motion-ok:[--enter-scale:0.96]",
          drawer ? "h-full" : "max-h-full",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
