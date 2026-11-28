"use client";

import { useId } from "react";

import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

import { NOTICE_DETAIL } from "./content";

interface NoticeDetailProps {
  open: boolean;
  onClose: () => void;
  variant: "desktop" | "mobile";
  /** Text of the button that closes it ("Volver a instrucciones" in the instructions view). */
  backLabel?: string;
}

/**
 * Full privacy notice: side panel on desktop (Figma 277:759) and window on mobile (180:1388).
 * TODO(backend): replace the prototype copy with the final notice.
 */
export function NoticeDetail({
  open,
  onClose,
  variant,
  backLabel = "Volver a instrucciones",
}: NoticeDetailProps) {
  const titleId = useId();

  if (variant === "desktop") {
    return (
      <Modal open={open} onClose={onClose} labelledBy={titleId} variant="drawer">
        <div className="flex min-h-full w-[520px] max-w-[100vw] flex-col items-start gap-5 bg-white p-8 drop-shadow-[0_0_20px_rgba(51,41,153,0.18)]">
          <div className="flex w-full items-center justify-between">
            <h2 id={titleId} className="font-display text-2xl leading-[30px] font-bold text-brand-deep">
              Información completa
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="flex size-10 items-center justify-center rounded-[10px] border border-line bg-white text-brand-deep outline-none hover:bg-page focus-visible:ring-2 focus-visible:ring-brand-blue"
            >
              <Icon name="x" size={20} />
            </button>
          </div>
          <p className="flex items-center gap-1.5 rounded-[14px] bg-[#fff4dc] py-[5px] pr-2.5 pl-2 text-[13px] font-semibold text-[#8a5a00]">
            <Icon name="info" size={14} className="shrink-0" />
            PROTOTIPO · Aviso ilustrativo para validar el diseño
          </p>
          {NOTICE_DETAIL.map((item) => (
            <section
              key={item.title}
              className="flex w-full flex-col gap-1.5 rounded-xl bg-page px-[18px] py-4"
            >
              <h3 className="text-base font-semibold text-brand-deep">{item.title}</h3>
              <p className="text-[15px] leading-[22px] text-body">{item.text}</p>
            </section>
          ))}
          <Button variant="outline" icon="arrow-left" onClick={onClose} className="w-full">
            {backLabel}
          </Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy={titleId}
      variant="mobile"
      className="w-full max-w-[358px]"
    >
      <div className="relative flex w-full flex-col items-start gap-3 rounded-2xl bg-white p-4 shadow-[0_12px_40px_0_rgba(32,32,56,0.18)]">
        <h2 id={titleId} className="pr-10 font-display text-2xl leading-[30px] font-bold text-brand-deep">
          PROTOTIPO
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-5 right-4 flex size-8 items-center justify-center rounded-full bg-brand-pale text-brand-blue outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
        >
          <Icon name="close" size={18} />
        </button>
        <p className="w-full text-sm leading-5 text-brand-stone">
          Aviso ilustrativo para validar el diseño
        </p>
        <div className="flex w-full flex-col gap-3 text-brand-deep">
          {NOTICE_DETAIL.map((item) => (
            <section key={item.title} className="flex w-full flex-col gap-1.5">
              <h3 className="font-display text-lg leading-[26px] font-bold">{item.title}</h3>
              <p className="text-[15px] leading-[21px]">{item.text}</p>
            </section>
          ))}
        </div>
        <Button variant="gradient" onClick={onClose}>
          {backLabel}
        </Button>
      </div>
    </Modal>
  );
}
