"use client";

import { useId } from "react";

import { Icon } from "@/components/icons/Icon";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { ROUTES } from "@/lib/routes";

interface NewSessionDialogProps {
  open: boolean;
  onClose: () => void;
  variant: "desktop" | "mobile";
}

/** The instructions, asked to start another session. */
export const NEW_SESSION_HREF = `${ROUTES.instructions}?new=1`;

const BODY = "Al crear una sesión nueva, este navegador dejará de reanudar automáticamente la anterior.";
const NOTE =
  "Antes de crearla, revisarás las instrucciones y la información sobre el uso de tus datos.";

/**
 * "¿Comenzar una nueva sesión?" (Figma 276:1320 desktop window, 180:1123 mobile modal).
 * "Continuar" goes to the instructions with `?new=1`, so "Continuar al pretest" starts another
 * session (`POST /sessions`). The backend keeps the previous one: it has no route to discard it.
 */
export function NewSessionDialog({ open, onClose, variant }: NewSessionDialogProps) {
  const titleId = useId();

  if (variant === "desktop") {
    return (
      <Modal open={open} onClose={onClose} labelledBy={titleId} variant="desktop">
        <div className="flex w-[560px] max-w-full flex-col gap-4 rounded-[20px] bg-white px-9 py-8 drop-shadow-[0_16px_20px_rgba(51,41,153,0.2)]">
          <p className="text-[13px] font-semibold tracking-[0.78px] text-brand-blue">NUEVA SESIÓN</p>
          <h2 id={titleId} className="font-display text-[28px] leading-[34px] font-bold text-brand-deep">
            ¿Comenzar una nueva sesión?
          </h2>
          <p className="text-base leading-6 text-body">{BODY}</p>
          <p className="flex items-start gap-3 rounded-xl bg-tint py-3.5 pr-[18px] pl-4 text-[15px] leading-[22px] text-brand-deep">
            <Icon name="info" size={20} className="mt-px shrink-0 text-brand-blue" />
            {NOTE}
          </p>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" icon={null} onClick={onClose}>
              Conservar mi sesión
            </Button>
            <ButtonLink href={NEW_SESSION_HREF}>Continuar</ButtonLink>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} variant="mobile" className="w-full max-w-[358px]">
      <div className="relative flex w-full flex-col gap-3 rounded-2xl bg-white p-4 shadow-[0_12px_40px_0_rgba(32,32,56,0.18)]">
        <p className="font-display text-xs leading-[17px] font-bold text-brand-deep">NUEVA SESIÓN</p>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-5 right-4 flex size-8 items-center justify-center rounded-full bg-brand-pale text-brand-blue outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
        >
          <Icon name="close" size={18} />
        </button>
        <div className="flex w-full flex-col gap-3 text-brand-deep">
          <h2 id={titleId} className="pr-10 font-display text-2xl leading-[30px] font-bold">
            ¿Comenzar una nueva sesión?
          </h2>
          <p className="text-base leading-[23px]">{BODY}</p>
        </div>
        <p className="w-full rounded-xl bg-brand-pale p-4 text-[15px] leading-[21px] text-brand-deep">
          {NOTE}
        </p>
        <div className="flex w-full flex-col gap-3">
          <Button variant="soft" onClick={onClose} className="font-normal">
            Conservar mi sesión
          </Button>
          <ButtonLink href={NEW_SESSION_HREF} variant="gradient">
            Continuar
          </ButtonLink>
        </div>
      </div>
    </Modal>
  );
}
