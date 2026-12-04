"use client";

import { useId } from "react";

import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { NoticeContent, NoticeSection } from "@/lib/notice";

import { NOTICE_DETAIL } from "./content";

interface NoticeDetailProps {
  open: boolean;
  onClose: () => void;
  variant: "desktop" | "mobile";
  /** Text of the button that closes it ("Volver a instrucciones" in the instructions view). */
  backLabel?: string;
  /**
   * Notice and terms in force, from the backend. `undefined` while they load and `null` when the
   * backend could not be asked: then the prototype copy of the design is shown, marked as such.
   */
  content?: NoticeContent | null;
}

/** Sections to show: the notice summary and the full text of each document. */
function sectionsOf(content: NoticeContent | null | undefined): NoticeSection[] {
  if (content === undefined) return [{ title: "Cargando el aviso…", text: "Un momento, por favor." }];
  if (content === null) return [...NOTICE_DETAIL];
  return [
    ...content.sections,
    ...content.documents.map((document) => ({
      title: `${document.title} · versión ${document.version}`,
      text: document.text,
    })),
  ];
}

/** Warning above the sections: prototype copy, or the marker of the demo documents. */
function warningOf(content: NoticeContent | null | undefined): string | null {
  if (content === undefined) return null;
  if (content === null) return "PROTOTIPO · Aviso ilustrativo para validar el diseño";
  return content.demo ? (content.marker ?? "Documentos de ejemplo, sin validez legal") : null;
}

/**
 * Full privacy notice: side panel on desktop (Figma 277:759) and window on mobile (180:1388). The
 * copy comes from `GET /entry` of the backend (`content`).
 */
export function NoticeDetail({
  open,
  onClose,
  variant,
  backLabel = "Volver a instrucciones",
  content,
}: NoticeDetailProps) {
  const titleId = useId();
  const sections = sectionsOf(content);
  const warning = warningOf(content);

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
          {warning && (
            <p className="flex items-center gap-1.5 rounded-[14px] bg-[#fff4dc] py-[5px] pr-2.5 pl-2 text-[13px] font-semibold text-[#8a5a00]">
              <Icon name="info" size={14} className="shrink-0" />
              {warning}
            </p>
          )}
          {sections.map((item) => (
            <section
              key={item.title}
              className="flex w-full flex-col gap-1.5 rounded-xl bg-page px-[18px] py-4"
            >
              <h3 className="text-base font-semibold text-brand-deep">{item.title}</h3>
              <p className="text-[15px] leading-[22px] whitespace-pre-line text-body">{item.text}</p>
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
          {content === null ? "PROTOTIPO" : "Información completa"}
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
          {content === null
            ? "Aviso ilustrativo para validar el diseño"
            : (warning ?? "Aviso de privacidad y términos vigentes")}
        </p>
        {/* Focusable so the text can be scrolled with the keyboard (WCAG 2.1.1). */}
        <div
          tabIndex={0}
          role="region"
          aria-label="Texto del aviso"
          className="flex max-h-[60vh] w-full flex-col gap-3 overflow-y-auto rounded text-brand-deep outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
        >
          {sections.map((item) => (
            <section key={item.title} className="flex w-full flex-col gap-1.5">
              <h3 className="font-display text-lg leading-[26px] font-bold">{item.title}</h3>
              <p className="text-[15px] leading-[21px] whitespace-pre-line">{item.text}</p>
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
