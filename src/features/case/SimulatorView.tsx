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

import { CardHeading, CaseDesktopFrame, CaseMobileFrame, CasePhoto } from "./CaseLayout";
import { DILEMMA, STAGES, type SimulatorState } from "./content";
import { DecisionOptionsDesktop, DecisionOptionsMobile } from "./DecisionOptions";
import { ConfirmDecision, ContextPanel, SupportPanel } from "./SimulatorOverlays";
import { useSimulator, type Simulator } from "./useSimulator";

/** Figma 279:495 (sin elegir), 279:605 (opción seleccionada), 279:717, 279:872, 279:1027 (desktop). */
export function SimulatorDesktop({ simulator }: { simulator: Simulator }) {
  return (
    <CaseDesktopFrame
      title="Simulador de decisiones"
      stage={STAGES.simulator}
      onContext={() => simulator.open("context")}
    >
      <ViewCard width={920}>
        {/* TODO(backend): Nukyo state is fixed until real progress drives it. */}
        <StageBanner
          image="/images/case-scholarship.png"
          nukyo={simulator.panel === "confirm" ? "thinking" : simulator.selected ? "wide" : "idle"}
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
        <TipBubble className="max-w-[682px]">{DILEMMA.tip}</TipBubble>
        <CardHeading eyebrow={DILEMMA.eyebrow} title={DILEMMA.question}>
          {DILEMMA.prompt}
        </CardHeading>
        <DecisionOptionsDesktop
          options={DILEMMA.options}
          selected={simulator.selected}
          onSelect={simulator.select}
          label={DILEMMA.question}
          name="decision-desktop"
        />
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
          {simulator.selected ? (
            <Button onClick={() => simulator.open("confirm")}>Confirmar decisión</Button>
          ) : (
            <Button disabled icon="lock" iconClassName="size-[18px]" className="disabled:bg-[#e4e2f0]!">
              Elige una opción
            </Button>
          )}
        </div>
      </ViewCard>
    </CaseDesktopFrame>
  );
}

/** Figma 176:475 (and 180:3630, 180:3765 with their windows), mobile. */
export function SimulatorMobile({ simulator }: { simulator: Simulator }) {
  return (
    <CaseMobileFrame
      stage={STAGES.simulator}
      title="Simulador de"
      highlight="decisiones"
      subtitle={DILEMMA.short}
    >
      <CasePhoto />
      <section className="flex w-full flex-col gap-3 rounded-2xl bg-white p-4 text-brand-deep">
        <h2 className="font-display text-lg leading-[26px] font-bold">Contexto del caso</h2>
        <p className="text-base leading-[23px]">{DILEMMA.context}</p>
      </section>
      <section className="flex w-full flex-col gap-2 rounded-xl border border-[#c9c7dd] bg-white p-4">
        <p className="text-xs leading-[17px] font-bold text-brand-blue">SITUACIÓN ACTUAL</p>
        <h2 className="font-display text-xl leading-7 font-bold text-brand-deep">{DILEMMA.scenario.title}</h2>
        <p className="text-base leading-[23px] text-brand-stone">{DILEMMA.scenario.text}</p>
      </section>
      <div className="flex w-full flex-col gap-3">
        <h2 className="font-display text-xl leading-7 font-bold text-brand-deep">
          ¿Qué harías en esta situación?
        </h2>
        <DecisionOptionsMobile
          options={DILEMMA.options}
          selected={simulator.selected}
          onSelect={simulator.select}
          label="¿Qué harías en esta situación?"
          name="decision-mobile"
        />
      </div>
      <div className="flex w-full flex-col gap-3">
        <Button variant="soft" onClick={() => simulator.open("support")} className="font-normal">
          Consultar información de apoyo
        </Button>
        <Button
          variant="gradient"
          onClick={() => simulator.open("confirm")}
          disabled={!simulator.selected}
        >
          Confirmar decisión
        </Button>
      </div>
      <NukyoTip state={simulator.selected ? "wide" : "idle"}>{DILEMMA.tip}</NukyoTip>
    </CaseMobileFrame>
  );
}

export function SimulatorView({ initialState = "default" }: { initialState?: SimulatorState }) {
  const simulator = useSimulator(initialState);
  const isDesktop = useIsDesktop();
  const variant = isDesktop ? "desktop" : "mobile";
  const option = DILEMMA.options.find((item) => item.letter === simulator.selected);
  return (
    <>
      <ResponsiveView
        desktop={<SimulatorDesktop simulator={simulator} />}
        mobile={<SimulatorMobile simulator={simulator} />}
      />
      {isDesktop && <ContextPanel open={simulator.panel === "context"} onClose={simulator.close} />}
      <SupportPanel open={simulator.panel === "support"} onClose={simulator.close} variant={variant} />
      <ConfirmDecision
        open={simulator.panel === "confirm"}
        onClose={simulator.close}
        onConfirm={simulator.confirm}
        option={option}
        variant={variant}
      />
    </>
  );
}
