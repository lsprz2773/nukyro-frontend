"use client";

import { Icon, type IconName } from "@/components/icons/Icon";
import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { MobileCard, ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { Button, ButtonLink } from "@/components/ui/Button";
import { BannerPhoto, StageBanner } from "@/components/ui/StageBanner";
import { StepTransition, useStepDirection } from "@/components/ui/StepTransition";
import { TipBubble } from "@/components/ui/TipBubble";
import { ClosingDesktopFrame, ClosingMobileFrame, CLOSING_STAGES } from "@/features/closing/ClosingLayout";
import { cn } from "@/lib/cn";
import type { NukyoState } from "@/lib/nukyo";
import { ROUTES } from "@/lib/routes";
import { useIsDesktop } from "@/lib/useIsDesktop";
import { STEP_TITLE, useFocusStepTitle } from "@/lib/useFocusStepTitle";

import { EvaluationOptions } from "@/features/assessments/EvaluationOptions";
import { scenarioBanner } from "@/lib/scenario-banner";
import type { AssessmentData } from "@/lib/assessment";
import { NUKYO_BUSY, NUKYO_ERROR, NUKYO_IDLE } from "@/lib/nukyo-state";

import { SITUATION_HINT, TIP, pad, type SituationStatus, type TransferState } from "./content";
import { ReviewDialog } from "./TransferDialogs";
import { useTransfer, type Transfer } from "./useTransfer";

const STATUS: Record<
  SituationStatus,
  { label: string; icon: IconName; desktop: string; glyph: string; mobile: string }
> = {
  current: { label: "Actual", icon: "eye", desktop: "text-brand-blue", glyph: "●", mobile: "text-indigo" },
  answered: { label: "Respondida", icon: "check", desktop: "text-[#1f7a4d]", glyph: "✓", mobile: "text-brand-stone" },
  pending: { label: "Pendiente", icon: "clock", desktop: "text-brand-stone", glyph: "○", mobile: "text-brand-stone" },
};

/** Nukyo warns about pending situations, thinks while the send is confirmed and alerts on errors. */
function nukyoOf(transfer: Transfer): NukyoState {
  if (transfer.sending || transfer.dialog === "confirm") return NUKYO_BUSY;
  if (transfer.dialog === "pending" || transfer.error) return NUKYO_ERROR;
  return NUKYO_IDLE;
}

/** Save or send error of the backend. */
function TransferError({ transfer }: { transfer: Transfer }) {
  return (
    <p role="alert" className="w-full text-sm font-semibold text-brand-deep empty:hidden">
      {transfer.error ?? ""}
    </p>
  );
}

interface ViewProps {
  transfer: Transfer;
  image?: string;
}

/** Figma 280:508 · "Vista 11 — Transferencia del aprendizaje" (desktop). */
export function TransferDesktop({ transfer, image }: ViewProps) {
  const direction = useStepDirection(transfer.index);
  const situation = transfer.situations[transfer.index];
  return (
    <ClosingDesktopFrame
      eyebrow={transfer.scenarioTitle ?? "EVALUACIÓN DE TRANSFERENCIA"}
      title="Aplica lo aprendido"
      stage={CLOSING_STAGES.transfer}
    >
      <ViewCard width={920}>
        <StageBanner image={image} nukyo={nukyoOf(transfer)} />
        <TipBubble>{TIP}</TipBubble>
        <ol aria-label="Situaciones" className="flex w-full items-start gap-2">
          {transfer.situations.map((_, i) => {
            const status = transfer.statusOf(i);
            const info = STATUS[status];
            return (
              <li key={i} className="min-w-px flex-1">
                <button
                  type="button"
                  onClick={() => transfer.open(i)}
                  aria-current={status === "current" ? "step" : undefined}
                  className={cn(
                    "flex w-full flex-col items-start gap-1 rounded-xl px-3 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2",
                    status === "current"
                      ? "border-2 border-brand-blue bg-tint"
                      : "border border-line bg-white hover:bg-page",
                  )}
                >
                  <span className="text-sm font-semibold text-brand-deep">Situación {pad(i + 1)}</span>
                  <span className={cn("flex items-center gap-1 text-[13px]", info.desktop)}>
                    <Icon name={info.icon} size={14} className="shrink-0" />
                    {info.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <StepTransition stepKey={transfer.index} direction={direction} className="flex w-full flex-col items-center gap-5">
          <div className="flex w-full flex-col items-center gap-2 text-center">
            <p className="w-full text-[13px] font-semibold tracking-[0.78px] text-brand-blue">
              SITUACIÓN {transfer.index + 1} DE {transfer.situations.length}
            </p>
            <h2 {...STEP_TITLE} className="outline-none w-full font-display text-[30px] leading-[38px] font-bold text-brand-deep">
              {situation.title}
            </h2>
            <p className="w-full text-[17px] leading-[26px] text-body">{SITUATION_HINT}</p>
          </div>
          <div className="flex w-full flex-col gap-2">
            <p className="text-[15px] font-semibold text-brand-deep">Tu respuesta</p>
            <EvaluationOptions
              question={situation}
              selected={transfer.current}
              onSelect={transfer.select}
              name={`transfer-desktop-${transfer.index}`}
              variant="desktop"
            />
          </div>
          <TransferError transfer={transfer} />
          <p className="w-full text-sm leading-[21px] text-brand-stone">
            Puedes revisar tu respuesta antes de finalizar la evaluación.
          </p>
          <div className="flex w-full items-center justify-between">
            {transfer.index === 0 ? (
              <ButtonLink href={ROUTES.posttest} variant="outline" icon="arrow-left">
                Anterior
              </ButtonLink>
            ) : (
              <Button variant="outline" icon="arrow-left" onClick={transfer.previous}>
                Anterior
              </Button>
            )}
            {transfer.isLast ? (
              <Button icon="flag" onClick={transfer.finish}>
                Finalizar evaluación
              </Button>
            ) : (
              <Button onClick={transfer.next}>Siguiente situación</Button>
            )}
          </div>
        </StepTransition>
      </ViewCard>
    </ClosingDesktopFrame>
  );
}

/** Figma 180:4180 · "Móvil · Vista 11 — Transferencia del aprendizaje". */
export function TransferMobile({ transfer, image }: ViewProps) {
  const direction = useStepDirection(transfer.index);
  const situation = transfer.situations[transfer.index];
  return (
    <ClosingMobileFrame
      navigation="Evaluación  /  Transferencia"
      stage={CLOSING_STAGES.transfer}
      title="Aplica lo"
      highlight="aprendido"
      subtitle={transfer.scenarioTitle ?? "Evaluación de transferencia"}
    >
      <BannerPhoto image={image} />
      <MobileCard>
        <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">
          Aplica los mismos principios
        </h2>
        <p className="w-full text-base leading-[23px] text-brand-deep">
          Responde a situaciones distintas de las presentadas durante la simulación.
        </p>
        <p className="w-full text-sm leading-5 text-brand-stone">
          Lee cada contexto y responde según sus indicaciones. Puedes volver a revisar tus respuestas.
        </p>
      </MobileCard>
      <MobileCard>
        <div className="flex w-full flex-col gap-3">
          <h2 className="font-display text-xl leading-7 font-bold text-brand-deep">Situaciones</h2>
          <p className="text-base leading-[23px] text-brand-stone">
            {transfer.index + 1} de {transfer.situations.length}
          </p>
        </div>
        <ol aria-label="Situaciones" className="flex w-full flex-col gap-2">
          {transfer.situations.map((_, i) => {
            const status = transfer.statusOf(i);
            const info = STATUS[status];
            const current = status === "current";
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => transfer.open(i)}
                  aria-current={current ? "step" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand-blue",
                    current ? "border-2 border-brand-pale bg-brand-pale" : "border border-brand-pale bg-white hover:bg-page",
                  )}
                >
                  <span
                    className={cn(
                      "shrink-0 font-display text-sm leading-5 font-bold",
                      current ? "text-indigo" : "text-brand-deep",
                    )}
                  >
                    {pad(i + 1)}
                  </span>
                  <span className="min-w-px flex-1 font-display text-sm leading-5 font-bold text-brand-deep">
                    Situación {pad(i + 1)}
                  </span>
                  <span className={cn("shrink-0 text-xs leading-[17px]", info.mobile)}>
                    {info.glyph} {info.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p aria-hidden="true" className="w-full text-xs leading-[17px] whitespace-pre-wrap text-brand-stone">
          {"● Actual   ✓ Respondida   ○ Pendiente"}
        </p>
      </MobileCard>
      <StepTransition stepKey={transfer.index} direction={direction} className="flex w-full flex-col gap-4">
        <section className="flex w-full flex-col gap-2.5 rounded-xl border border-[#c9c7dd] bg-white p-4">
          <p className="text-xs leading-[17px] font-bold text-brand-blue">
            SITUACIÓN {transfer.index + 1} DE {transfer.situations.length}
          </p>
          <h2 {...STEP_TITLE} className="outline-none font-display text-xl leading-7 font-bold text-brand-deep">{situation.title}</h2>
          <p className="text-base leading-[23px] text-brand-stone">{SITUATION_HINT}</p>
        </section>
        <MobileCard>
          <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">Tu respuesta</h2>
          <p className="w-full text-base leading-[23px] text-brand-deep">{SITUATION_HINT}</p>
          <EvaluationOptions
            question={situation}
            selected={transfer.current}
            onSelect={transfer.select}
            name={`transfer-mobile-${transfer.index}`}
            variant="mobile"
          />
          <TransferError transfer={transfer} />
          <p className="w-full text-sm leading-5 text-brand-stone">
            Puedes revisar tu respuesta antes de finalizar la evaluación.
          </p>
        </MobileCard>
      </StepTransition>
      <div className="flex w-full flex-col gap-3">
        <Button
          variant="soft"
          onClick={transfer.previous}
          disabled={transfer.index === 0}
          className="rounded-xl"
        >
          Anterior
        </Button>
        {transfer.isLast ? (
          <Button variant="gradient" onClick={transfer.finish}>
            Finalizar evaluación
          </Button>
        ) : (
          <Button variant="gradient" onClick={transfer.next}>
            Siguiente situación
          </Button>
        )}
      </div>
      <div className="w-full p-4">
        <NukyoTip state={nukyoOf(transfer)}>{TIP}</NukyoTip>
      </div>
    </ClosingMobileFrame>
  );
}

/**
 * Transfer evaluation. `data` is the evaluation of the current session (from the backend);
 * without it, the preview's sample situations in `initialState`.
 */
export function TransferView({ initialState = "situation", data }: { initialState?: TransferState; data?: AssessmentData }) {
  const image = scenarioBanner(data?.scenarioKey);
  const transfer = useTransfer({ initialState, data });
  useFocusStepTitle(transfer.index);
  const isDesktop = useIsDesktop();
  return (
    <>
      <ResponsiveView
        desktop={<TransferDesktop transfer={transfer} image={image} />}
        mobile={<TransferMobile transfer={transfer} image={image} />}
      />
      {/* The review window renders once, for the layout on screen. */}
      <ReviewDialog transfer={transfer} variant={isDesktop ? "desktop" : "mobile"} />
    </>
  );
}
