"use client";

import Image from "next/image";
import { useId, useState, type ReactNode } from "react";
import { useCaseScenario } from "./ScenarioContext";

import { cn } from "@/lib/cn";
import { Icon, type IconName } from "@/components/icons/Icon";
import { NukyoAvatar } from "@/components/nukyo/NukyoAvatar";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

import { CONFIRM_TIP, CONTEXT_PANEL } from "./content";
import type { SupportInfo } from "./dilemma";
import type { Simulator } from "./useSimulator";

type Variant = "desktop" | "mobile";

interface OverlayProps {
  open: boolean;
  onClose: () => void;
}

function PanelHeader({ titleId, title, onClose }: { titleId: string; title: string; onClose: () => void }) {
  return (
    <div className="flex w-full items-center justify-between">
      <h2 id={titleId} className="font-display text-2xl leading-[30px] font-bold text-brand-deep">
        {title}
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
  );
}

function MobileClose({ onClose }: { onClose: () => void }) {
  return (
    <button
      type="button"
      onClick={onClose}
      aria-label="Cerrar"
      className="absolute top-0 right-0 flex size-8 items-center justify-center rounded-full bg-brand-pale text-brand-blue outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
    >
      <Icon name="close" size={18} />
    </button>
  );
}

/** "Contexto del caso" (Figma 279:827): left panel next to the rail. Desktop only. */
export function ContextPanel({
  open,
  onClose,
  backLabel = "Volver a la decisión",
  text = CONTEXT_PANEL.text,
}: OverlayProps & { backLabel?: string; text?: string }) {
  const titleId = useId();
  const scenario = useCaseScenario();
  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} variant="drawer-left">
      <div className="flex min-h-full w-[480px] max-w-[100vw] flex-col items-start gap-5 bg-white p-8 drop-shadow-[0_0_20px_rgba(51,41,153,0.18)]">
        <PanelHeader titleId={titleId} title="Contexto del caso" onClose={onClose} />
        {scenario.image && <div className="relative h-[200px] w-full overflow-hidden rounded-[14px]">
          <Image src={scenario.image} alt="" fill sizes="416px" className="object-cover" />
        </div>}
        <p className="w-full text-base leading-[25px] text-body">{text}</p>
        {scenario.isPilot && <>
        <h3 className="w-full text-base font-semibold text-brand-deep">Personas involucradas</h3>
        <ul className="flex w-full flex-wrap items-start gap-2">
          {CONTEXT_PANEL.people.map((person) => (
            <li
              key={person}
              className="flex items-center gap-1.5 rounded-[14px] bg-page py-[5px] pr-2.5 pl-2 text-[13px] font-semibold text-brand-stone"
            >
              <Icon name="user" size={14} />
              {person}
            </li>
          ))}
        </ul>
        </>}
        <Button variant="outline" icon="arrow-left" onClick={onClose}>
          {backLabel}
        </Button>
      </div>
    </Modal>
  );
}

/** Collapsible section of the mobile support window ("Explanation Accordion"). */
function SupportSection({
  icon,
  image,
  title,
  children,
}: {
  icon?: IconName;
  image?: string;
  title: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(true);
  const contentId = useId();
  return (
    <section className="relative flex w-full items-center gap-3 rounded-2xl border border-brand-pale bg-white py-4 pr-9 pl-4">
      <span className="shrink-0 p-1 text-brand-blue">
        {image ? (
          <Image src={image} alt="" width={32} height={32} />
        ) : (
          icon && <Icon name={icon} size={32} />
        )}
      </span>
      <div className="flex min-w-px flex-1 flex-col gap-3 text-brand-deep">
        <h3 className="font-display text-xl leading-7 font-bold">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={contentId}
            onClick={() => setOpen((value) => !value)}
            className="w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
          >
            {title}
            <Icon
              name="chevron-right"
              size={20}
              className={cn(
                "absolute top-[19px] right-[11px] text-brand-deep motion-ok:transition-transform motion-ok:duration-200",
                open && "rotate-90",
              )}
            />
          </button>
        </h3>
        <div
          id={contentId}
          hidden={!open}
          className="flex w-full flex-col gap-3 motion-fade:animate-enter motion-ok:[--enter-y:-4px]"
        >
          {children}
        </div>
      </div>
    </section>
  );
}

/** "Información de apoyo": right panel on desktop (279:984), window on mobile (180:3668). */
export function SupportPanel({
  open,
  onClose,
  variant,
  support,
  short,
}: OverlayProps & { variant: Variant; support: SupportInfo; short: string }) {
  const titleId = useId();

  if (variant === "desktop") {
    return (
      <Modal open={open} onClose={onClose} labelledBy={titleId} variant="drawer">
        <div className="flex min-h-full w-[480px] max-w-[100vw] flex-col items-start gap-5 bg-white p-8 drop-shadow-[0_0_20px_rgba(51,41,153,0.18)]">
          <PanelHeader titleId={titleId} title="Información de apoyo" onClose={onClose} />
          <p className="w-full text-[15px] leading-[22px] text-body">{support.intro}</p>
          <section className="flex w-full flex-col gap-2 rounded-xl bg-page px-[18px] py-4">
            <h3 className="text-base font-semibold text-brand-deep">{support.request.title}</h3>
            <p className="text-[15px] leading-[22px] text-body">{support.request.text}</p>
            <ul className="flex flex-wrap gap-2">
              {support.request.data.map((item) => (
                <li
                  key={item}
                  className="rounded-[14px] bg-tint px-2.5 py-[5px] text-[13px] font-semibold text-brand-blue"
                >
                  {item}
                </li>
              ))}
            </ul>
          </section>
          <section className="flex w-full flex-col gap-2 rounded-xl bg-page px-[18px] py-4">
            <h3 className="text-base font-semibold text-brand-deep">{support.permissions.title}</h3>
            <ul className="flex flex-col gap-2 text-[15px] leading-[22px] text-body">
              {support.permissions.questions.map((question) => (
                <li key={question} className="whitespace-pre-wrap">
                  {`•  ${question}`}
                </li>
              ))}
            </ul>
          </section>
          <section className="flex w-full flex-col gap-2 rounded-xl bg-page px-[18px] py-4">
            <h3 className="text-base font-semibold text-brand-deep">{support.criteria.title}</h3>
            <p className="text-[15px] leading-[22px] text-body">{support.criteria.text}</p>
          </section>
          <div className="flex w-full items-start gap-3 rounded-xl bg-tint py-3.5 pr-[18px] pl-4 text-brand-deep">
            <Icon name="bulb" size={20} className="shrink-0 text-brand-blue" />
            <div className="flex min-w-px flex-1 flex-col gap-0.5">
              <p className="text-base font-semibold">Consejo de Nukyo</p>
              <p className="text-[15px] leading-[22px]">{support.tip}</p>
            </div>
          </div>
          <Button variant="outline" icon="arrow-left" onClick={onClose} className="w-full">
            Volver al simulador
          </Button>
          <p className="w-full text-center text-sm leading-[21px] text-brand-stone">
            Tu selección se conserva al volver.
          </p>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} variant="mobile" className="w-full max-w-[358px]">
      <div className="flex max-h-[716px] w-full flex-col gap-3 overflow-y-auto rounded-2xl bg-white p-4 shadow-[-8px_0_32px_0_rgba(32,32,56,0.16)]">
        <div className="relative flex w-full flex-col gap-1">
          <p className="pr-10 font-display text-xs leading-[17px] font-bold text-brand-blue">
            INFORMACIÓN DE APOYO
          </p>
          <h2 id={titleId} className="font-display text-2xl leading-[30px] font-bold text-brand-deep">
            Antes de decidir
          </h2>
          <p className="text-[15px] leading-[21px] text-brand-stone">
            Revisa la información relevante para este dilema.
          </p>
          <p className="text-[13px] leading-[19px] text-brand-deep">{short}</p>
          <MobileClose onClose={onClose} />
        </div>
        <SupportSection image="/images/activity-analyze.png" title={support.request.title}>
          <p className="text-[15px] leading-[21px]">{support.request.text}</p>
          <ul className="flex flex-wrap items-center gap-2">
            {support.request.data.map((item) => (
              <li
                key={item}
                className="rounded-full bg-brand-pale px-3 py-1.5 text-xs leading-[17px] font-bold text-brand-deep"
              >
                {item}
              </li>
            ))}
          </ul>
        </SupportSection>
        <SupportSection icon="shield-check" title={support.permissions.title}>
          <ul className="text-[15px] leading-[21px]">
            {support.permissions.questions.map((question) => (
              <li key={question}>• {question}</li>
            ))}
          </ul>
        </SupportSection>
        <SupportSection icon="book-open" title={support.criteria.title}>
          <p className="text-[15px] leading-[21px]">{support.criteria.text}</p>
        </SupportSection>
        <NukyoTip>{support.tip}</NukyoTip>
        <div className="flex w-full flex-col gap-2">
          <Button variant="gradient" onClick={onClose}>
            Volver al simulador
          </Button>
          <p className="w-full text-center text-xs leading-[17px] text-brand-stone">
            Tu selección se conserva al volver.
          </p>
        </div>
      </div>
    </Modal>
  );
}

/** "Confirma tu decisión": window on desktop (279:1141) and mobile (180:3803). */
export function ConfirmDecision({
  open,
  onClose,
  simulator,
  variant,
}: OverlayProps & { simulator: Simulator; variant: Variant }) {
  const titleId = useId();
  const { option, dilemma } = simulator;
  if (!option) return null;
  const reasons = dilemma.reasons.filter((reason) => simulator.reasons.includes(reason.key));
  const confirmLabel = simulator.pending ? "Guardando tu decisión…" : "Confirmar y continuar";
  const chosenReasons = reasons.length > 0 && (
    <div className="flex w-full flex-col gap-1.5">
      <p className="text-xs font-semibold tracking-[0.72px] text-brand-stone">TUS RAZONES</p>
      <ul className="flex w-full flex-col gap-1 text-[15px] leading-[22px] text-brand-deep">
        {reasons.map((reason) => (
          <li key={reason.key}>• {reason.label}</li>
        ))}
      </ul>
    </div>
  );
  const errorLine = (
    <p role="alert" className="w-full text-sm font-semibold text-brand-deep empty:hidden">
      {simulator.error ?? ""}
    </p>
  );

  if (variant === "desktop") {
    return (
      <Modal open={open} onClose={onClose} labelledBy={titleId} variant="desktop">
        <div className="flex w-[600px] max-w-full flex-col gap-4 rounded-[20px] bg-white px-9 py-8 drop-shadow-[0_16px_20px_rgba(51,41,153,0.2)]">
          <p className="text-[13px] font-semibold tracking-[0.78px] text-brand-blue">{dilemma.eyebrow}</p>
          <h2 id={titleId} className="font-display text-[28px] leading-[34px] font-bold text-brand-deep">
            Confirma tu decisión
          </h2>
          <p className="text-base leading-6 text-body">
            Revisa tu elección antes de continuar con el caso.
          </p>
          <p className="text-xs font-semibold tracking-[0.72px] text-brand-stone">OPCIÓN SELECCIONADA</p>
          <div className="flex w-full items-center gap-4 rounded-[14px] border-2 border-brand-blue bg-tint py-4 pr-[22px] pl-[18px]">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-blue text-base font-semibold text-white">
              {option.letter}
            </span>
            <span className="flex min-w-px flex-1 flex-col gap-0.5">
              <span className="text-[17px] font-semibold text-brand-deep">{option.title}</span>
              <span className="text-[15px] leading-[22px] text-body">{option.detail}</span>
            </span>
            <span className="flex size-6 shrink-0 items-center justify-center rounded-xl bg-brand-blue text-white">
              <Icon name="check" size={14} />
            </span>
          </div>
          {chosenReasons}
          <p className="flex w-full items-start gap-3 rounded-xl bg-tint py-3.5 pr-[18px] pl-4 text-[15px] leading-[22px] text-brand-deep">
            <Icon name="info" size={20} className="mt-px shrink-0 text-brand-blue" />
            Al confirmar, avanzarás para conocer las consecuencias de esta decisión.
          </p>
          <div className="flex w-full items-center gap-3">
            <NukyoAvatar size={48} state={simulator.pending ? "thinking" : simulator.nukyo} className="shrink-0" />
            <p className="min-w-px flex-1 text-[15px] leading-[22px] font-medium text-brand-deep">
              {CONFIRM_TIP}
            </p>
          </div>
          {errorLine}
          <div className="flex w-full justify-end gap-3 pt-2">
            <Button variant="outline" icon="arrow-left" onClick={onClose} disabled={simulator.pending}>
              Volver a revisar
            </Button>
            <Button onClick={simulator.confirm} disabled={simulator.pending} aria-busy={simulator.pending}>
              {confirmLabel}
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal open={open} onClose={onClose} labelledBy={titleId} variant="mobile" className="w-full max-w-[358px]">
      <div className="flex max-h-[716px] w-full flex-col gap-3 overflow-y-auto rounded-2xl bg-white p-4 shadow-[0_12px_40px_0_rgba(32,32,56,0.18)]">
        <div className="relative flex w-full flex-col gap-2">
          <div className="flex w-full items-center gap-3">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-pale text-brand-blue">
              <Icon name="check-circle" size={28} />
            </span>
            <p className="min-w-px flex-1 font-display text-xs leading-[17px] font-bold text-brand-blue">
              CONFIRMACIÓN
            </p>
          </div>
          <MobileClose onClose={onClose} />
          <div className="flex w-full flex-col gap-2 text-brand-deep">
            <h2 id={titleId} className="font-display text-2xl leading-[30px] font-bold">
              Confirma tu decisión
            </h2>
            <p className="text-base leading-[23px]">Revisa tu elección antes de continuar con el caso.</p>
          </div>
          <p className="text-sm leading-5 text-brand-stone">{dilemma.short}</p>
        </div>
        <div className="flex w-full flex-col gap-3 rounded-2xl border border-brand-pale bg-white p-4">
          <p className="font-display text-xs leading-[17px] font-bold text-brand-blue">OPCIÓN SELECCIONADA</p>
          <div className="flex w-full items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-pale text-2xl leading-[30px] font-bold text-brand-deep">
              {option.letter}
            </span>
            <div className="flex min-w-px flex-1 flex-col gap-2">
              <p className="font-display text-xl leading-7 font-bold text-brand-deep">{option.title}</p>
              <p className="text-base leading-[23px] text-brand-stone">{option.detail}</p>
            </div>
          </div>
        </div>
        {chosenReasons}
        <p className="flex w-full items-center gap-3 rounded-2xl bg-brand-pale px-4 py-3 text-[15px] leading-[21px] text-brand-deep">
          <span aria-hidden="true" className="text-[17px] leading-6 font-bold text-brand-blue">
            ⓘ
          </span>
          Al confirmar, avanzarás para conocer las consecuencias de esta decisión.
        </p>
        <NukyoTip state={simulator.pending ? "thinking" : simulator.nukyo}>{CONFIRM_TIP}</NukyoTip>
        {errorLine}
        <div className="flex w-full flex-col gap-3">
          <Button variant="soft" onClick={onClose} className="rounded-xl border border-brand-pale" disabled={simulator.pending}>
            Volver a revisar
          </Button>
          <Button variant="gradient" onClick={simulator.confirm} disabled={simulator.pending} aria-busy={simulator.pending}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
