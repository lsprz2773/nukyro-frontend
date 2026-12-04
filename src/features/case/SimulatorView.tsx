"use client";

import { Icon } from "@/components/icons/Icon";
import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { Button, ButtonLink } from "@/components/ui/Button";
import { StageBanner } from "@/components/ui/StageBanner";
import { TipBubble } from "@/components/ui/TipBubble";
import { ROUTES } from "@/lib/routes";
import { useIsDesktop } from "@/lib/useIsDesktop";
import { useCaseScenario } from "./ScenarioContext";

import { CardHeading, CaseDesktopFrame, CaseMobileFrame, CasePhoto } from "./CaseLayout";
import { CONTEXT_PANEL, DILEMMA, STAGES, SUPPORT, type Dilemma, type SimulatorState } from "./content";
import { DecisionOptionsDesktop, DecisionOptionsMobile } from "./DecisionOptions";
import type { SupportInfo } from "./dilemma";
import { ReasonChoices } from "./ReasonChoices";
import { ConfirmDecision, ContextPanel, SupportPanel } from "./SimulatorOverlays";
import { useSimulator, type LiveDecision, type Simulator } from "./useSimulator";

/** Label of the confirm button while it cannot be used yet. */
function lockedLabel(simulator: Simulator): string {
  return simulator.option ? "Elige al menos una razón" : "Elige una opción";
}

/** Error of the backend under the options (the confirmation window shows it too). */
function DecisionError({ simulator }: { simulator: Simulator }) {
  if (simulator.panel === "confirm") return null;
  return (
    <p role="alert" className="w-full text-sm font-semibold text-brand-deep empty:hidden">
      {simulator.error ?? ""}
    </p>
  );
}

/** Figma 279:495 (sin elegir), 279:605 (opción seleccionada), 279:717, 279:872, 279:1027 (desktop). */
export function SimulatorDesktop({ simulator }: { simulator: Simulator }) {
  const { image } = useCaseScenario();
  const { dilemma } = simulator;
  return (
    <CaseDesktopFrame
      title="Simulador de decisiones"
      stage={STAGES.simulator}
      onContext={() => simulator.open("context")}
    >
      <ViewCard width={920}>
        <StageBanner
          image={image}
          nukyo={simulator.panel === "confirm" ? "thinking" : simulator.nukyo}
          action={
            <button
              type="button"
              onClick={() => simulator.open("context")}
              className="flex items-center gap-1.5 rounded-[10px] bg-white py-2 pr-3 pl-3.5 text-sm font-semibold text-brand-blue outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-blue"
            >
              Ver contexto completo
              <Icon name="arrow-right" size={16} />
            </button>
          }
        />
        <TipBubble className="max-w-[682px]">{dilemma.tip}</TipBubble>
        <CardHeading eyebrow={dilemma.eyebrow} title={dilemma.question}>
          {dilemma.prompt}
        </CardHeading>
        <DecisionOptionsDesktop
          options={dilemma.options}
          selected={simulator.selected}
          onSelect={simulator.select}
          label={dilemma.question}
          name="decision-desktop"
        />
        <ReasonChoices simulator={simulator} variant="desktop" />
        <DecisionError simulator={simulator} />
        <div className="flex w-full items-center justify-between">
          <ButtonLink href={ROUTES.caseIntro} variant="outline" icon="arrow-left">
            Regresar
          </ButtonLink>
          <button
            type="button"
            onClick={() => simulator.open("support")}
            className="inline-flex items-center gap-2 rounded-lg p-2 text-[15px] font-semibold text-brand-blue outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-blue"
          >
            <Icon name="book" size={18} />
            Información de apoyo
          </button>
          {simulator.canConfirm ? (
            <Button onClick={() => simulator.open("confirm")}>Confirmar decisión</Button>
          ) : (
            <Button disabled icon="lock" iconClassName="size-[18px]" className="disabled:bg-[#e4e2f0]!">
              {lockedLabel(simulator)}
            </Button>
          )}
        </div>
      </ViewCard>
    </CaseDesktopFrame>
  );
}

/** Figma 176:475 (and 180:3630, 180:3765 with their windows), mobile. */
export function SimulatorMobile({ simulator }: { simulator: Simulator }) {
  const { dilemma } = simulator;
  return (
    <CaseMobileFrame
      stage={STAGES.simulator}
      title="Simulador de"
      highlight="decisiones"
      subtitle={dilemma.short}
    >
      <CasePhoto />
      <section className="flex w-full flex-col gap-3 rounded-2xl bg-white p-4 text-brand-deep">
        <h2 className="font-display text-lg leading-[26px] font-bold">Contexto del caso</h2>
        <p className="text-base leading-[23px]">{dilemma.context}</p>
      </section>
      <section className="flex w-full flex-col gap-2 rounded-xl border border-[#c9c7dd] bg-white p-4">
        <p className="text-xs leading-[17px] font-bold text-brand-blue">SITUACIÓN ACTUAL</p>
        <h2 className="font-display text-xl leading-7 font-bold text-brand-deep">{dilemma.scenario.title}</h2>
        <p className="text-base leading-[23px] text-brand-stone">{dilemma.scenario.text}</p>
      </section>
      <div className="flex w-full flex-col gap-3">
        <h2 className="font-display text-xl leading-7 font-bold text-brand-deep">
          ¿Qué harías en esta situación?
        </h2>
        <DecisionOptionsMobile
          options={dilemma.options}
          selected={simulator.selected}
          onSelect={simulator.select}
          label="¿Qué harías en esta situación?"
          name="decision-mobile"
        />
      </div>
      <ReasonChoices simulator={simulator} variant="mobile" />
      <DecisionError simulator={simulator} />
      <div className="flex w-full flex-col gap-3">
        <Button variant="soft" onClick={() => simulator.open("support")} className="font-normal">
          Consultar información de apoyo
        </Button>
        <Button variant="gradient" onClick={() => simulator.open("confirm")} disabled={!simulator.canConfirm}>
          Confirmar decisión
        </Button>
      </div>
      <NukyoTip state={simulator.nukyo}>{dilemma.tip}</NukyoTip>
    </CaseMobileFrame>
  );
}

export interface SimulatorViewProps {
  initialState?: SimulatorState;
  /** The decision node of the session (from the backend); without it the design's sample. */
  dilemma?: Dilemma;
  live?: LiveDecision;
  /** "Información de apoyo" of the live decision. */
  support?: SupportInfo;
}

export function SimulatorView({ initialState = "default", dilemma = DILEMMA, live, support = SUPPORT }: SimulatorViewProps) {
  const simulator = useSimulator({ initial: initialState, dilemma, live });
  const isDesktop = useIsDesktop();
  const variant = isDesktop ? "desktop" : "mobile";
  return (
    <>
      <ResponsiveView
        desktop={<SimulatorDesktop simulator={simulator} />}
        mobile={<SimulatorMobile simulator={simulator} />}
      />
      {isDesktop && (
        <ContextPanel
          open={simulator.panel === "context"}
          onClose={simulator.close}
          text={live ? dilemma.context : CONTEXT_PANEL.text}
        />
      )}
      <SupportPanel
        open={simulator.panel === "support"}
        onClose={simulator.close}
        variant={variant}
        support={support}
        short={dilemma.short}
      />
      <ConfirmDecision
        open={simulator.panel === "confirm"}
        onClose={simulator.close}
        simulator={simulator}
        variant={variant}
      />
    </>
  );
}
