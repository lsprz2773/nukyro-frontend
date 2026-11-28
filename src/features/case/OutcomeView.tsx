"use client";

import Image from "next/image";
import { useId, useState } from "react";

import { cn } from "@/lib/cn";
import { Icon } from "@/components/icons/Icon";
import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { ButtonLink } from "@/components/ui/Button";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { StageBanner } from "@/components/ui/StageBanner";
import { TipBubble } from "@/components/ui/TipBubble";
import { ROUTES } from "@/lib/routes";

import { BlockTitle, CardHeading, CaseDesktopFrame, CaseMobileFrame, CasePhoto } from "./CaseLayout";
import { OUTCOME, STAGES } from "./content";

/** Figma 279:1179 · "Vista 08 — Desenlace del caso" (desktop). */
export function OutcomeDesktop() {
  return (
    <CaseDesktopFrame title="Desenlace del caso" stage={STAGES.outcome}>
      <ViewCard width={920}>
        {/* TODO(backend): Nukyo state is fixed until real progress drives it. */}
        <StageBanner image="/images/case-scholarship.png" nukyo="idle" />
        <TipBubble>{OUTCOME.tip}</TipBubble>
        <CardHeading eyebrow={OUTCOME.eyebrow} title={OUTCOME.title}>
          {OUTCOME.text}
        </CardHeading>
        <BlockTitle>Efectos sobre el caso</BlockTitle>
        <ul className="flex w-full items-start gap-4">
          {OUTCOME.effects.map((effect) => (
            <FeatureCard key={effect.title} icon={effect.icon} title={effect.title}>
              {effect.text}
            </FeatureCard>
          ))}
        </ul>
        <div className="flex w-full items-center justify-end">
          <ButtonLink href={ROUTES.journey}>Ver mi recorrido</ButtonLink>
        </div>
      </ViewCard>
    </CaseDesktopFrame>
  );
}

/** "Consecuencia · …" of the mobile outcome, collapsible ("Desplegar · Ver detalle de efectos"). */
function EffectItem({ effect }: { effect: (typeof OUTCOME.effects)[number] }) {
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
export function OutcomeMobile() {
  return (
    <CaseMobileFrame
      stage={STAGES.outcome}
      title="Desenlace del"
      highlight="caso"
      subtitle="Caso de becas · Desenlace final"
    >
      <CasePhoto />
      <section className="flex w-full items-center gap-3 rounded-2xl border border-brand-pale bg-white p-4">
        <span className="flex w-14 shrink-0 items-center rounded-xl bg-brand-pale p-1 text-brand-blue">
          <Icon name="shield-check" size={44} strokeWidth={3.3} />
        </span>
        <div className="flex min-w-px flex-1 flex-col gap-2">
          <p className="text-xs leading-[17px] font-bold text-brand-blue">{OUTCOME.eyebrow}</p>
          <h2 className="font-display text-xl leading-7 font-bold text-brand-deep">{OUTCOME.title}</h2>
          <p className="text-base leading-[23px] text-brand-stone">{OUTCOME.text}</p>
        </div>
      </section>
      <div className="flex w-full flex-col gap-3">
        <h2 className="font-display text-xl leading-7 font-bold text-brand-deep">Efectos sobre el caso</h2>
        <ul className="flex w-full flex-col gap-3">
          {OUTCOME.effects.map((effect) => (
            <EffectItem key={effect.title} effect={effect} />
          ))}
        </ul>
      </div>
      <div className="flex w-full flex-col gap-3">
        <NukyoTip>{OUTCOME.tip}</NukyoTip>
        <ButtonLink href={ROUTES.journey} variant="gradient">
          Ver mi recorrido
        </ButtonLink>
      </div>
    </CaseMobileFrame>
  );
}

export function OutcomeView() {
  // TODO(backend): the outcome depends on the decisions of the session.
  return <ResponsiveView desktop={<OutcomeDesktop />} mobile={<OutcomeMobile />} />;
}
