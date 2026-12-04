"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";

import { Icon } from "@/components/icons/Icon";
import { DesktopFrame } from "@/components/layout/DesktopFrame";
import { MobileFrame } from "@/components/layout/MobileFrame";
import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { MobileCard, MobileHeading, ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Highlight } from "@/components/ui/Highlight";
import { MobileStageProgress, StageProgress } from "@/components/ui/StageProgress";
import { BannerPhoto, StageBanner } from "@/components/ui/StageBanner";
import { TipBubble } from "@/components/ui/TipBubble";
import type { IconName } from "@/components/icons/Icon";
import type { EntryScenario } from "@/lib/server/contracts";
import type { NoticeContent } from "@/lib/notice";
import { NUKYO_BUSY, NUKYO_ERROR, NUKYO_IDLE } from "@/lib/nukyo-state";
import { ROUTES } from "@/lib/routes";
import { scenarioBanner } from "@/lib/scenario-banner";
import { useIsDesktop } from "@/lib/useIsDesktop";

import {
  DATA_SUMMARY,
  FINAL_NOTICE_NOTE,
  HOW_TO,
  JOURNEY,
  PROGRESS_NOTE,
  STAGE,
  TIP,
  type InstructionsState,
} from "./content";
import { AcceptanceBoxes, StartError } from "./AcceptanceBoxes";
import { NoticeDetail } from "./NoticeDetail";
import { useStartJourney, type StartJourney } from "./useStartJourney";

const SCENARIO_INTROS: Readonly<Record<string, string>> = {
  "DEMO-BECAS": "Desarrolla un sistema para gestionar solicitudes de becas universitarias.",
  "DEMO-EQUIDAD": "Revisa cómo un sistema de clasificación afecta a quienes buscan una oportunidad de formación laboral.",
  "DEMO-INCIDENTES": "Responde a una alerta antes de abrir un portal de citas.",
  "DEMO-LICENCIAS": "Decide cómo distribuir un instalador que incorpora código de terceros.",
  "DEMO-PORTAL-ACCESIBLE": "Prioriza las barreras que impiden reservar un taller municipal.",
};

interface LayoutProps {
  onOpenNotice: () => void;
  start: StartJourney;
  scenarios?: readonly EntryScenario[];
  idPrefix: string;
  image: string;
  /** Notice in force (`GET /entry`), or `null` when the backend could not be asked. */
  notice?: NoticeContent | null;
}

function ScenarioPicker({ scenarios = [], start, idPrefix }: Pick<LayoutProps, "scenarios" | "start" | "idPrefix">) {
  if (scenarios.length < 2) return null;
  const ordered = [...scenarios].sort((a, b) => Number(b.key === "DEMO-BECAS") - Number(a.key === "DEMO-BECAS"));
  return (
    <fieldset disabled={start.pending} className="flex w-full flex-col gap-2">
      <legend className="mb-2 text-lg font-semibold text-brand-deep">Elige un caso</legend>
      {scenarios.some(({ key }) => key === "DEMO-BECAS") && (
        <p className="text-sm text-body">Si participas en el piloto, empieza por el caso de becas.</p>
      )}
      {ordered.map(({ key, title, introduction = SCENARIO_INTROS[key] }) => (
        <label key={key} className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-white p-3">
          <input
            className="mt-1 size-5 shrink-0 accent-brand-blue focus-visible:outline-2 focus-visible:outline-brand-blue"
            type="radio"
            name={`scenario-${idPrefix}`}
            checked={start.scenarioKey === key}
            onChange={() => start.selectScenario(key)}
          />
          <span className="flex flex-col gap-1 text-sm text-body">
            <span className="font-semibold text-brand-deep">{title}</span>
            {key === "DEMO-BECAS" ? <span>Caso del piloto</span> : <span>Práctica</span>}
            {introduction && <span>{introduction.split("\n", 1)[0]}</span>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

const DATA_ICONS: IconName[] = ["shield", "list", "target", "clock", "mail"];

/**
 * "Información sobre tus datos": the summary of the notice in force, or the illustrative copy of
 * the design when the backend could not be asked.
 */
function dataSummaryOf(notice: NoticeContent | null | undefined) {
  if (!notice) return DATA_SUMMARY;
  return notice.sections.map((section, index) => ({ ...section, icon: DATA_ICONS[index] ?? "info" }));
}

/** The notice is not final: prototype copy, or sample documents of a demo backend. */
function isIllustrative(notice: NoticeContent | null | undefined): boolean {
  return !notice || notice.demo;
}

/** Nukyo thinks while the session starts and is alarmed when it fails. */
function nukyoOf(start: StartJourney) {
  if (start.pending) return NUKYO_BUSY;
  return start.error && !start.needsAcceptance ? NUKYO_ERROR : NUKYO_IDLE;
}

/** Card of the desktop grids ("Tarjeta · …"): soft background, 40 px icon box, title and text. */
function InfoCard({ badge, title, text }: { badge: ReactNode; title: string; text: string }) {
  return (
    <li className="flex min-w-px flex-1 flex-col items-start gap-2 self-start rounded-[14px] bg-page p-[18px]">
      <span className="flex size-10 items-center justify-center rounded-[10px] border border-line bg-white text-brand-blue">
        {badge}
      </span>
      <span className="text-base font-semibold text-brand-deep">{title}</span>
      <span className="text-[15px] leading-[22px] text-body">{text}</span>
    </li>
  );
}

const ILLUSTRATIVE_BADGE =
  "rounded-[14px] bg-[#fff4dc] px-2.5 py-[5px] text-[13px] font-semibold whitespace-nowrap text-[#8a5a00]";

/** Figma 277:395 (and 277:577 with the panel open), desktop. */
export function InstructionsDesktop({ onOpenNotice, start, notice, scenarios, idPrefix, image }: LayoutProps) {
  const dataCards = [...dataSummaryOf(notice), PROGRESS_NOTE];
  return (
    <DesktopFrame
      rail={{ active: "home" }}
      eyebrow="ANTES DE COMENZAR"
      title="Instrucciones e información previa"
      aside={<StageProgress stage={STAGE.current} total={STAGE.total} />}
    >
      <ViewCard width={920}>
        <StageBanner image={image} nukyo={nukyoOf(start)} />
        <TipBubble>{TIP}</TipBubble>
        <div className="flex w-full flex-col items-center gap-2 text-center">
          <p className="w-full text-[13px] font-semibold tracking-[0.78px] text-brand-blue">
            ANTES DE COMENZAR
          </p>
          <h2 className="w-full font-display text-[30px] leading-[38px] font-bold text-brand-deep">
            El recorrido, en breve
          </h2>
          <p className="w-full text-[17px] leading-[26px] text-body">
            Así se organiza tu experiencia en Nukyro.
          </p>
        </div>
        <ol className="flex w-full items-start gap-3">
          {JOURNEY.map((step, index) => (
            <InfoCard
              key={step.title}
              badge={<span className="text-base font-bold">{index + 1}</span>}
              title={step.title}
              text={step.text}
            />
          ))}
        </ol>
        <h3 className="w-full text-lg font-semibold text-brand-deep">Cómo participar</h3>
        <ul className="flex w-full flex-col gap-2.5">
          {HOW_TO.map((step) => (
            <li key={step.title} className="flex w-full items-start gap-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-tint text-brand-blue">
                <Icon name={step.icon} size={18} />
              </span>
              <span className="flex min-w-px flex-1 flex-col gap-0.5">
                <span className="text-base font-semibold text-brand-deep">{step.title}</span>
                <span className="text-[15px] leading-[22px] text-body">{step.text}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="flex w-full items-center gap-2.5">
          <h3 className="min-w-px flex-1 text-lg font-semibold text-brand-deep">
            Información sobre tus datos
          </h3>
          {isIllustrative(notice) && <span className={ILLUSTRATIVE_BADGE}>Contenido ilustrativo</span>}
        </div>
        {[dataCards.slice(0, 3), dataCards.slice(3)].map((row, index) => (
          <ul key={index} className="flex w-full items-start gap-3">
            {row.map((item) => (
              <InfoCard
                key={item.title}
                badge={<Icon name={item.icon} size={20} />}
                title={item.title}
                text={item.text}
              />
            ))}
          </ul>
        ))}
        <div className="flex w-full items-center justify-between">
          <p className="text-sm text-brand-stone">{isIllustrative(notice) ? FINAL_NOTICE_NOTE : ""}</p>
          <button
            type="button"
            onClick={onOpenNotice}
            disabled={start.pending}
            className="inline-flex items-center gap-2 rounded-lg p-2 text-[15px] font-semibold whitespace-nowrap text-brand-blue outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-blue"
          >
            Consultar información completa
            <Icon name="arrow-right" size={18} />
          </button>
        </div>
        <ScenarioPicker scenarios={scenarios} start={start} idPrefix={idPrefix} />
        <AcceptanceBoxes start={start} variant="desktop" onOpenNotice={onOpenNotice} />
        <StartError start={start} />
        <div className="flex w-full items-center justify-between">
          <ButtonLink href={ROUTES.welcome} variant="outline" icon="arrow-left">
            Volver
          </ButtonLink>
          <Button onClick={start.submit} disabled={start.pending} aria-busy={start.pending}>
            {start.pending ? "Preparando tu sesión…" : "Continuar al pretest"}
          </Button>
        </div>
      </ViewCard>
    </DesktopFrame>
  );
}

/** Figma 180:1167 (and 180:1294 with the notice open), mobile. */
export function InstructionsMobile({ onOpenNotice, start, notice, scenarios, idPrefix, image }: LayoutProps) {
  return (
    <MobileFrame navigation="Antes de comenzar">
      <div className="flex w-full flex-col gap-2">
        <MobileStageProgress stage={STAGE.current} total={STAGE.total} />
        <MobileHeading
          title={
            <>
              Antes de <Highlight>comenzar</Highlight>
            </>
          }
          subtitle="Instrucciones e información previa"
        />
      </div>
      <BannerPhoto image={image} />
      <MobileCard>
        <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">
          El recorrido, en breve
        </h2>
        <ol className="flex w-full flex-col gap-3">
          {JOURNEY.map((step, index) => (
            <li key={step.title} className="flex w-full items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-pale font-display text-base leading-[22px] font-bold text-indigo">
                {index + 1}
              </span>
              <span className="flex min-w-px flex-1 flex-col gap-1 text-brand-deep">
                <span className="font-display text-base leading-[23px] font-bold">{step.title}</span>
                <span className="text-sm leading-5">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </MobileCard>
      <MobileCard className="gap-2">
        <h2 className="w-full font-display text-lg leading-[26px] font-bold text-brand-deep">
          {PROGRESS_NOTE.title}
        </h2>
        <p className="w-full text-sm leading-5 text-brand-stone">{PROGRESS_NOTE.text}</p>
      </MobileCard>
      <MobileCard>
        <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">
          Cómo participar
        </h2>
        <ul className="flex w-full flex-col gap-2">
          {HOW_TO.map((step) => (
            <li key={step.title} className="flex w-full items-center gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-brand-pale text-brand-blue">
                {"image" in step.mobile ? (
                  <Image src={step.mobile.image} alt="" width={24} height={24} />
                ) : (
                  <Icon name={step.mobile.icon} size={24} strokeWidth={1.8} />
                )}
              </span>
              <span className="flex min-w-px flex-1 flex-col gap-1 text-brand-deep">
                <span className="font-display text-base leading-[23px] font-bold">{step.title}</span>
                <span className="text-sm leading-5">{step.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </MobileCard>
      <MobileCard className="gap-2.5">
        <div className="flex w-full flex-col gap-3">
          <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">
            Información sobre tus datos
          </h2>
          {isIllustrative(notice) && (
            <p className="w-full rounded-full bg-brand-pale p-1.5 text-xs leading-[17px] text-brand-deep">
              Contenido ilustrativo
            </p>
          )}
        </div>
        <dl className="flex w-full flex-col gap-1 text-sm leading-5">
          {dataSummaryOf(notice).map((item) => (
            <div key={item.title} className="flex w-full flex-col gap-3">
              <dt className="font-display font-bold text-brand-deep">{item.title}</dt>
              <dd className="text-brand-stone">{item.text}</dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          onClick={onOpenNotice}
          disabled={start.pending}
          aria-haspopup="dialog"
          className="flex w-full items-center justify-between rounded-lg bg-brand-pale p-2.5 text-left font-display text-sm leading-5 font-bold text-indigo outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
        >
          Consultar información completa
          <Icon name="chevron-down" size={20} className="shrink-0 text-brand-deep" />
        </button>
        {isIllustrative(notice) && (
          <p className="w-full text-xs leading-[17px] text-brand-stone">{FINAL_NOTICE_NOTE}</p>
        )}
      </MobileCard>
      <ScenarioPicker scenarios={scenarios} start={start} idPrefix={idPrefix} />
      <AcceptanceBoxes start={start} variant="mobile" onOpenNotice={onOpenNotice} />
      <StartError start={start} />
      <div className="flex w-full flex-col gap-3">
        <ButtonLink href={ROUTES.welcome} variant="soft" className="rounded-xl">
          Volver
        </ButtonLink>
        <Button variant="gradient" onClick={start.submit} disabled={start.pending} aria-busy={start.pending}>
          {start.pending ? "Preparando tu sesión…" : "Continuar al pretest"}
        </Button>
      </div>
      <div className="w-full p-4">
        <NukyoTip state={nukyoOf(start)}>{TIP}</NukyoTip>
      </div>
    </MobileFrame>
  );
}

export interface InstructionsViewProps {
  initialState?: InstructionsState;
  scenarios?: readonly EntryScenario[];
  /** Notice in force (`GET /entry`), or `null` when the backend could not be asked. */
  notice?: NoticeContent | null;
  /**
   * Show the three boxes: nobody has accepted the documents in this browser yet, or the account
   * has not. A participant who already accepted them starts directly.
   */
  needsAcceptance?: boolean;
  /** Came from "Comenzar nueva sesión": start another session even if one can be resumed. */
  forceNew?: boolean;
  /**
   * The session is still being read (the `<Suspense>` fallback): the boxes and "Continuar al
   * pretest" wait, so nothing ticked here is lost when the real view replaces this one.
   */
  loading?: boolean;
}

export function InstructionsView({
  initialState = "overview",
  notice = null,
  scenarios = [],
  needsAcceptance = true,
  forceNew = false,
  loading = false,
}: InstructionsViewProps) {
  const [noticeOpen, setNoticeOpen] = useState(initialState === "notice");
  const journey = useStartJourney({ needsAcceptance, forceNew, requiresScenario: scenarios.length > 1 });
  const start = loading ? { ...journey, pending: true } : journey;
  const scenarioKey = start.scenarioKey || (scenarios.length === 1 ? scenarios.at(0)?.key : undefined);
  const image = scenarioBanner(scenarioKey);
  const isDesktop = useIsDesktop();
  const openNotice = () => setNoticeOpen(true);
  return (
    <>
      <ResponsiveView
        desktop={<InstructionsDesktop onOpenNotice={openNotice} start={start} notice={notice} scenarios={scenarios} image={image} idPrefix="desktop" />}
        mobile={<InstructionsMobile onOpenNotice={openNotice} start={start} notice={notice} scenarios={scenarios} image={image} idPrefix="mobile" />}
      />
      <NoticeDetail
        open={noticeOpen}
        onClose={() => setNoticeOpen(false)}
        variant={isDesktop ? "desktop" : "mobile"}
        content={notice}
      />
    </>
  );
}
