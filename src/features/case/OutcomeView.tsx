"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { useCaseScenario } from "./ScenarioContext";

import { cn } from "@/lib/cn";
import { Icon } from "@/components/icons/Icon";
import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { ButtonLink } from "@/components/ui/Button";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { StageBanner } from "@/components/ui/StageBanner";
import { TipBubble } from "@/components/ui/TipBubble";
import { NUKYO_DONE } from "@/lib/nukyo-state";
import { ROUTES } from "@/lib/routes";

import { BlockTitle, CardHeading, CaseDesktopFrame, CaseMobileFrame, CasePhoto } from "./CaseLayout";
import { OUTCOME, STAGES } from "./content";
import { SAMPLE_OUTCOME, type Effect, type Outcome } from "./views-data";

export { outcomeOf, type Outcome } from "./views-data";

const NO_EFFECTS = "En tu recorrido no ocurrieron sucesos adicionales: el desenlace resume tus decisiones.";

/** Figma 279:1179 · "Vista 08 — Desenlace del caso" (desktop). */
export function OutcomeDesktop({ outcome }: { outcome: Outcome }) {
  const { image } = useCaseScenario();
  return (
    <CaseDesktopFrame title="Desenlace del caso" stage={STAGES.outcome}>
      <ViewCard width={920}>
        <StageBanner image={image} nukyo={outcome.illustrative ? "idle" : NUKYO_DONE} />
        <TipBubble>{OUTCOME.tip}</TipBubble>
        <CardHeading eyebrow={OUTCOME.eyebrow} title={outcome.title}>
          {outcome.text}
        </CardHeading>
        <BlockTitle>Efectos sobre el caso</BlockTitle>
        {outcome.effects.length > 0 ? (
          <ul className="flex w-full items-start gap-4">
            {outcome.effects.map((effect) => (
              <FeatureCard key={effect.title} icon={effect.icon} title={effect.title}>
                {effect.text}
              </FeatureCard>
            ))}
          </ul>
        ) : (
          <p className="w-full text-[15px] leading-[22px] text-body">{NO_EFFECTS}</p>
        )}
        <div className="flex w-full items-center justify-end">
          <ButtonLink href={ROUTES.journey}>Ver mi recorrido</ButtonLink>
        </div>
      </ViewCard>
    </CaseDesktopFrame>
  );
}

/** "Consecuencia · …" of the mobile outcome, collapsible ("Desplegar · Ver detalle de efectos"). */
function EffectItem({ effect }: { effect: Effect }) {
  const [open, setOpen] = useState(true);
  const textId = useId();
  return (
    <li className="relative w-full rounded-2xl border border-brand-pale bg-white p-4">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={textId}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
      >
        <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-pale">
          <Image src={effect.image} alt="" width={24} height={24} />
        </span>
        <span className="flex min-w-px flex-1 flex-col gap-1.5 pr-6 text-brand-deep">
          <span className="font-display text-xl leading-7 font-bold">{effect.title}</span>
          <span
            id={textId}
            hidden={!open}
            className="text-base leading-[23px] motion-fade:animate-enter motion-ok:[--enter-y:-4px]"
          >
            {effect.text}
          </span>
        </span>
        <Icon
          name="chevron-right"
          size={20}
          className={cn(
            "absolute top-[19px] right-[15px] text-brand-deep motion-ok:transition-transform motion-ok:duration-200",
            open && "rotate-90",
          )}
        />
      </button>
    </li>
  );
}

/** Figma 180:3886 · "Móvil · Vista 08 — Desenlace del caso". */
export function OutcomeMobile({ outcome }: { outcome: Outcome }) {
  return (
    <CaseMobileFrame
      stage={STAGES.outcome}
      title="Desenlace del"
      highlight="caso"
      subtitle="Desenlace final"
    >
      <CasePhoto />
      <section className="flex w-full items-center gap-3 rounded-2xl border border-brand-pale bg-white p-4">
        <span className="flex w-14 shrink-0 items-center rounded-xl bg-brand-pale p-1 text-brand-blue">
          <Icon name="shield-check" size={44} strokeWidth={3.3} />
        </span>
        <div className="flex min-w-px flex-1 flex-col gap-2">
          <p className="text-xs leading-[17px] font-bold text-brand-blue">{OUTCOME.eyebrow}</p>
          <h2 className="font-display text-xl leading-7 font-bold text-brand-deep">{outcome.title}</h2>
          <p className="text-base leading-[23px] text-brand-stone">{outcome.text}</p>
        </div>
      </section>
      <div className="flex w-full flex-col gap-3">
        <h2 className="font-display text-xl leading-7 font-bold text-brand-deep">Efectos sobre el caso</h2>
        {outcome.effects.length > 0 ? (
          <ul className="flex w-full flex-col gap-3">
            {outcome.effects.map((effect) => (
              <EffectItem key={effect.title} effect={effect} />
            ))}
          </ul>
        ) : (
          <p className="w-full text-base leading-[23px] text-brand-stone">{NO_EFFECTS}</p>
        )}
      </div>
      <div className="flex w-full flex-col gap-3">
        <NukyoTip state={outcome.illustrative ? "idle" : NUKYO_DONE}>{OUTCOME.tip}</NukyoTip>
        <ButtonLink href={ROUTES.journey} variant="gradient">
          Ver mi recorrido
        </ButtonLink>
      </div>
    </CaseMobileFrame>
  );
}

/**
 * Outcome of the case. `outcome` is the outcome node the backend reached with the session's
 * decisions (the client never computes it); without it, the design's sample copy.
 */
export function OutcomeView({ outcome = SAMPLE_OUTCOME }: { outcome?: Outcome }) {
  return <ResponsiveView desktop={<OutcomeDesktop outcome={outcome} />} mobile={<OutcomeMobile outcome={outcome} />} />;
}
