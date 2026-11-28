"use client";

import Image from "next/image";
import { useId, useState } from "react";

import { Icon } from "@/components/icons/Icon";
import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { MobileCard, ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { ButtonLink } from "@/components/ui/Button";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { StageBanner } from "@/components/ui/StageBanner";
import { TipBubble } from "@/components/ui/TipBubble";
import { cn } from "@/lib/cn";
import { ROUTES } from "@/lib/routes";

import { BlockTitle, CardHeading, CaseDesktopFrame, CaseMobileFrame } from "./CaseLayout";
import { JOURNEY, STAGES } from "./content";

interface ReflectionProps {
  reflection: string;
  onChange: (value: string) => void;
}

/** Figma 279:1280 · "Vista 09 — Recorrido y retroalimentación" (desktop). */
export function JourneyDesktop({ reflection, onChange }: ReflectionProps) {
  const fieldId = useId();
  return (
    <CaseDesktopFrame title="Tu recorrido y reflexión" stage={STAGES.journey}>
      <ViewCard width={920}>
        {/* TODO(backend): Nukyo state is fixed until real progress drives it. */}
        <StageBanner image="/images/case-scholarship.png" nukyo="idle" />
        <TipBubble>{JOURNEY.tip}</TipBubble>
        <CardHeading eyebrow="CASO DE BECAS · RECORRIDO COMPLETO" title="Tu recorrido y reflexión">
          Consulta tu recorrido completo y reflexiona sobre cómo tomaste tus decisiones.
        </CardHeading>
        <BlockTitle>Tu recorrido</BlockTitle>
        <ol className="flex w-full flex-col gap-2.5">
          {JOURNEY.steps.map((step) => (
            <li
              key={step.title}
              className="flex w-full items-center gap-3.5 rounded-xl bg-page px-4 py-3.5"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-[10px] text-base font-semibold",
                  step.done ? "bg-brand-blue text-white" : "bg-[#ededf7] text-brand-deep",
                )}
              >
                {step.mark}
              </span>
              <span className="flex min-w-px flex-1 flex-col gap-0.5">
                <span className="text-base font-semibold text-brand-deep">{step.title}</span>
                <span className="text-[15px] text-body">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
        <BlockTitle>Aspectos para revisar</BlockTitle>
        <ul className="flex w-full items-start gap-4">
          {JOURNEY.aspects.map((aspect) => (
            <FeatureCard key={aspect.title} icon={aspect.icon} title={aspect.title}>
              {aspect.text}
            </FeatureCard>
          ))}
        </ul>
        <BlockTitle>Para seguir reflexionando</BlockTitle>
        <div className="flex w-full flex-col gap-2">
          <label htmlFor={fieldId} className="text-[15px] font-semibold text-brand-deep">
            {JOURNEY.question}
          </label>
          <textarea
            id={fieldId}
            value={reflection}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Escribe tu reflexión (opcional)…"
            className="h-[110px] w-full resize-none rounded-xl border border-field bg-white px-4 py-3.5 text-base text-brand-deep outline-none placeholder:text-brand-stone focus-visible:border-brand-blue focus-visible:shadow-[inset_0_0_0_1px_#4737ff]"
          />
        </div>
        <p className="w-full text-sm leading-[21px] text-brand-stone">
          No hay una única forma de analizar el caso.
        </p>
        <div className="flex w-full items-center justify-end">
          <ButtonLink href={ROUTES.posttest}>Continuar al postest</ButtonLink>
        </div>
        <p className="w-full text-right text-sm leading-[21px] text-brand-stone">
          En la siguiente etapa podrás comparar lo que aprendiste.
        </p>
      </ViewCard>
    </CaseDesktopFrame>
  );
}

/** Figma 180:3970 · "Móvil · Vista 09 — Recorrido y retroalimentación". */
export function JourneyMobile({ reflection, onChange }: ReflectionProps) {
  const fieldId = useId();
  return (
    <CaseMobileFrame
      stage={STAGES.journey}
      title="Tu recorrido y"
      highlight="reflexión"
      subtitle="Caso de becas · Recorrido completo"
    >
      <MobileCard>
        <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">Tu recorrido</h2>
        <ol className="relative flex w-full flex-col gap-3">
          <span aria-hidden="true" className="absolute top-1 left-[15px] h-[176px] w-0.5 bg-brand-blue" />
          {JOURNEY.steps.map((step) => (
            <li key={step.title} className="relative flex w-full items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-pale font-display text-sm leading-[19px] font-bold text-brand-blue"
              >
                {step.mark}
              </span>
              <span className="flex min-w-px flex-1 flex-col gap-1">
                <span className="font-display text-lg leading-[26px] font-bold text-brand-deep">
                  {step.title}
                </span>
                <span className="text-sm leading-5 text-brand-stone">{step.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </MobileCard>
      <MobileCard>
        <div className="flex w-full items-center gap-3 p-1">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-pale text-brand-blue">
            <Icon name="list" size={26} strokeWidth={2.17} />
          </span>
          <div className="flex min-w-px flex-1 flex-col gap-1.5">
            <h2 className="font-display text-lg leading-[26px] font-bold text-brand-deep">
              Decisiones del caso
            </h2>
            <p className="text-sm leading-5 text-brand-stone">Consulta tu recorrido completo.</p>
          </div>
        </div>
      </MobileCard>
      <MobileCard>
        <div className="flex w-full flex-col gap-2 font-display font-bold">
          <p className="text-xs leading-[17px] text-brand-blue">REFLEXIÓN SOBRE EL RECORRIDO</p>
          <h2 className="text-xl leading-7 text-brand-deep">Aspectos para revisar</h2>
        </div>
        <ul className="flex w-full flex-col gap-3">
          {JOURNEY.aspects.map((aspect) => (
            <li key={aspect.title} className="flex w-full items-center gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-brand-pale">
                <Image src={aspect.image} alt="" width={24} height={24} />
              </span>
              <span className="flex min-w-px flex-1 flex-col gap-1 text-brand-deep">
                <span className="font-display text-lg leading-[26px] font-bold">{aspect.title}</span>
                <span className="text-[15px] leading-[21px]">{aspect.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </MobileCard>
      <MobileCard>
        <div className="flex w-full items-center gap-3">
          <Image src="/images/bulb-3d.png" alt="" width={28} height={28} className="shrink-0" />
          <h2 className="min-w-px flex-1 font-display text-xl leading-7 font-bold text-brand-deep">
            Para seguir reflexionando
          </h2>
        </div>
        <label htmlFor={fieldId} className="w-full text-base leading-[23px] text-brand-deep">
          {JOURNEY.question}
        </label>
        <textarea
          id={fieldId}
          value={reflection}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Escribe tu reflexión (opcional)…"
          className="h-[140px] w-full resize-none rounded-lg border border-brand-pale bg-white px-4 py-3 text-[15px] leading-[21px] text-brand-deep outline-none placeholder:text-brand-stone focus-visible:border-brand-blue"
        />
        <p className="w-full text-sm leading-5 text-brand-stone">No hay una única forma de analizar el caso.</p>
      </MobileCard>
      <div className="flex w-full flex-col gap-3">
        <p className="w-full text-xs leading-[17px] text-brand-stone">
          En la siguiente etapa podrás comparar lo que aprendiste.
        </p>
        <ButtonLink href={ROUTES.posttest} variant="gradient">
          Continuar al postest
        </ButtonLink>
      </div>
      <div className="w-full p-4">
        <NukyoTip>{JOURNEY.tip}</NukyoTip>
      </div>
    </CaseMobileFrame>
  );
}

export function JourneyView() {
  // TODO(backend): list the real decisions and save the optional reflection.
  const [reflection, setReflection] = useState("");
  return (
    <ResponsiveView
      desktop={<JourneyDesktop reflection={reflection} onChange={setReflection} />}
      mobile={<JourneyMobile reflection={reflection} onChange={setReflection} />}
    />
  );
}
