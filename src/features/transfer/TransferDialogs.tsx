"use client";

import { useId } from "react";

import { Icon } from "@/components/icons/Icon";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Notice } from "@/components/ui/Notice";
import { StatusBadge } from "@/components/ui/StatusBadge";

import { pad } from "./content";
import type { Transfer } from "./useTransfer";

const COPY = {
  pending: {
    title: "Tienes situaciones pendientes",
    text: "Revisa las situaciones señaladas antes de continuar con el cierre.",
    action: "Revisar pendientes",
  },
  confirm: {
    title: "¿Finalizar la evaluación?",
    text: "Las cinco situaciones tienen respuesta. Puedes revisarlas antes de confirmar el envío.",
    action: "Confirmar envío",
  },
} as const;

/**
 * Final review of the transfer evaluation: "Tienes situaciones pendientes" (desktop 280:755,
 * mobile 180:4333) and "¿Finalizar la evaluación?" (desktop 280:901, mobile 180:4377).
 */
export function ReviewDialog({
  transfer,
  variant,
}: {
  transfer: Transfer;
  variant: "desktop" | "mobile";
}) {
  const titleId = useId();
  const kind = transfer.dialog;
  if (!kind) return null;

  const copy = COPY[kind];
  const answered = transfer.situations.length - transfer.pending.length;
  const count = `${answered} de ${transfer.situations.length} situaciones respondidas`;
  const pendingLines = transfer.pending.map((i) => `Situación ${pad(i + 1)} · Pendiente`);
  const onAction = kind === "pending" ? transfer.reviewPending : transfer.confirm;

  if (variant === "desktop") {
    return (
      <Modal open onClose={transfer.closeDialog} labelledBy={titleId} variant="desktop">
        <div className="flex w-[560px] max-w-full flex-col items-start gap-4 rounded-[20px] bg-white px-9 py-8 drop-shadow-[0_16px_20px_rgba(51,41,153,0.2)]">
          <h2 id={titleId} className="w-full font-display text-[28px] leading-[34px] font-bold text-brand-deep">
            {copy.title}
          </h2>
          <p className="w-full text-base leading-6 text-body">{copy.text}</p>
          {kind === "pending" ? (
            <>
              <StatusBadge tone="warning" icon="clock">
                {count}
              </StatusBadge>
              <Notice tone="warning" icon="alert" title="Pendientes">
                <ul>
                  {pendingLines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </Notice>
            </>
          ) : (
            <>
              <StatusBadge tone="success" icon="check">
                {count}
              </StatusBadge>
              <Notice tone="success" icon="check">
                Todas las situaciones tienen respuesta.
              </Notice>
            </>
          )}
          <div className="flex w-full items-start justify-end gap-3 pt-2">
            <Button variant="outline" icon={null} onClick={transfer.closeDialog}>
              Seguir revisando
            </Button>
            <Button
              icon={kind === "pending" ? "arrow-right" : "send"}
              onClick={onAction}
              disabled={transfer.sending}
              aria-busy={transfer.sending}
            >
              {transfer.sending ? "Enviando…" : copy.action}
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open
      onClose={transfer.closeDialog}
      labelledBy={titleId}
      variant="mobile"
      className="w-full max-w-[358px]"
    >
      <div className="relative flex max-h-[716px] w-full flex-col items-start gap-3 overflow-y-auto rounded-2xl bg-white p-4">
        <p className="w-full pr-10 font-display text-xs leading-[17px] font-bold text-brand-blue">
          EVALUACIÓN DE TRANSFERENCIA
        </p>
        <button
          type="button"
          onClick={transfer.closeDialog}
          aria-label="Cerrar"
          className="absolute top-5 right-4 flex size-8 items-center justify-center rounded-full bg-brand-pale text-brand-blue outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
        >
          <Icon name="close" size={18} />
        </button>
        <div className="flex w-full flex-col gap-3 text-brand-deep">
          <h2 id={titleId} className="font-display text-2xl leading-[30px] font-bold">
            {copy.title}
          </h2>
          <p className="text-base leading-[23px]">{copy.text}</p>
        </div>
        <div className="flex w-full flex-col gap-3 rounded-xl bg-brand-pale p-4">
          <p className="font-display text-lg leading-[26px] font-bold text-brand-deep">{count}</p>
          <ul className="text-[15px] leading-[21px] text-brand-deep">
            {kind === "pending" ? (
              pendingLines.map((line) => <li key={line}>○ {line}</li>)
            ) : (
              <li>✓ Todas las situaciones tienen respuesta.</li>
            )}
          </ul>
        </div>
        <div className="flex w-full flex-col gap-3">
          <Button variant="soft" onClick={transfer.closeDialog} className="font-normal">
            Seguir revisando
          </Button>
          <Button variant="gradient" onClick={onAction} disabled={transfer.sending} aria-busy={transfer.sending}>
            {transfer.sending ? "Enviando…" : copy.action}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
