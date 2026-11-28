"use client";

import { useEffect, useId, useRef, useState } from "react";

import { Icon } from "@/components/icons/Icon";
import { MotionSetting } from "@/components/settings/MotionSetting";
import { TextLink } from "@/components/ui/TextLink";
import { ROUTES } from "@/lib/routes";

/**
 * "Usuario · menú" of the rail: a disclosure button that opens a panel next to the rail with the
 * account links and the animation preference. Esc or a click outside closes it and the focus
 * goes back to the button.
 * TODO(backend): show the signed-in account and "Cerrar sesión".
 */
export function UserMenu() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const titleId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    }
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (panel.current?.contains(target) || button.current?.contains(target)) return;
      setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <div className="relative">
      <button
        ref={button}
        type="button"
        aria-label="Menú de usuario"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex size-11 shrink-0 items-center justify-center rounded-[22px] bg-rail-active text-white outline-none transition-colors hover:bg-[#3a3960] focus-visible:ring-2 focus-visible:ring-rail-accent aria-expanded:bg-[#3a3960]"
      >
        <Icon name="user" size={20} />
      </button>
      <div
        ref={panel}
        id={panelId}
        role="region"
        aria-labelledby={titleId}
        hidden={!open}
        className="absolute bottom-0 left-[72px] z-30 w-72 rounded-2xl border border-line bg-white p-4 text-left shadow-[0_16px_32px_rgba(32,32,56,0.18)]"
      >
        <h2 id={titleId} className="font-display text-lg font-bold text-brand-deep">
          Tu cuenta
        </h2>
        <p className="mt-1 text-[13px] text-brand-stone">Estás usando Nukyro sin iniciar sesión.</p>
        <div className="-mx-2 mt-2 flex flex-wrap">
          <TextLink href={ROUTES.login} icon="user">
            Iniciar sesión
          </TextLink>
          <TextLink href={ROUTES.register}>
            Crear cuenta
          </TextLink>
        </div>
        <hr className="my-3 border-line" />
        <MotionSetting />
      </div>
    </div>
  );
}
