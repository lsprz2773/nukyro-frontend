"use client";

import Image from "next/image";

import { ConsequenceList, DecisionDetailList } from "@/components/case/DecisionInsights";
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

import { BlockTitle, CardHeading, CaseDesktopFrame, CaseMobileFrame, CasePhoto } from "./CaseLayout";
import { JOURNEY, STAGES } from "./content";
import { useCaseScenario } from "./ScenarioContext";
import { SAMPLE_JOURNEY, type Journey } from "./views-data";

export { journeyBeforeSummary, journeyFromSummary, type Journey, type JourneyStep } from "./views-data";

const NOT_WRITTEN = "Piensa en tu respuesta: no necesitas escribirla y no se guarda.";

function Next({ journey, variant }: { journey: Journey; variant: "primary" | "gradient" }) {
  return journey.complete ? (
    <ButtonLink href={ROUTES.summary} variant={variant}>
      Ver mi resumen
    </ButtonLink>
  ) : (
    <ButtonLink href={ROUTES.posttest} variant={variant}>
      Continuar al postest
    </ButtonLink>
  );
}

function nextNote(journey: Journey): string {
  return journey.complete
    ? "Tu resumen reúne tus resultados y las consecuencias del caso."
    : "Al terminar las evaluaciones verás cada decisión con su retroalimentación.";
}

/** Figma 279:1280 · "Vista 09 — Recorrido y retroalimentación" (desktop). */
export function JourneyDesktop({ journey }: { journey: Journey }) {
  const { image } = useCaseScenario();
  return (
    <CaseDesktopFrame title="Tu recorrido y reflexión" stage={STAGES.journey}>
      <ViewCard width={920}>
        <StageBanner image={image} nukyo={journey.complete ? "wink" : "idle"} />
        <TipBubble>{JOURNEY.tip}</TipBubble>
        <CardHeading eyebrow="RECORRIDO COMPLETO" title="Tu recorrido y reflexión">
          Consulta tu recorrido completo y reflexiona sobre cómo tomaste tus decisiones.
        </CardHeading>
        <BlockTitle>Tu recorrido</BlockTitle>
        <ol className="flex w-full flex-col gap-2.5">
          {journey.steps.map((step) => (
            <li key={`${step.mark}-${step.title}`} className="flex w-full items-center gap-3.5 rounded-xl bg-page px-4 py-3.5">
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center self-start rounded-[10px] text-base font-semibold",
                  step.done ? "bg-brand-blue text-white" : "bg-[#ededf7] text-brand-deep",
                )}
              >
                {step.mark}
              </span>
              <span className="flex min-w-px flex-1 flex-col gap-0.5">
                <span className="text-base font-semibold text-brand-deep">{step.title}</span>
                <span className="text-[15px] text-body">{step.text}</span>
                {step.detail && <DecisionDetailList detail={step.detail} />}
              </span>
            </li>
          ))}
        </ol>
        {journey.consequences.length > 0 && (
          <>
            <BlockTitle>Consecuencias de tus decisiones</BlockTitle>
            <ConsequenceList consequences={journey.consequences} explained />
          </>
        )}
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
          <p className="text-[15px] font-semibold text-brand-deep">{JOURNEY.question}</p>
          <p className="text-[15px] leading-[22px] text-body">{NOT_WRITTEN}</p>
        </div>
        <p className="w-full text-sm leading-[21px] text-brand-stone">
          No hay una única forma de analizar el caso.
        </p>
        <div className="flex w-full items-center justify-end">
          <Next journey={journey} variant="primary" />
        </div>
        <p className="w-full text-right text-sm leading-[21px] text-brand-stone">{nextNote(journey)}</p>
      </ViewCard>
    </CaseDesktopFrame>
  );
}

/** Figma 180:3970 · "Móvil · Vista 09 — Recorrido y retroalimentación". */
export function JourneyMobile({ journey }: { journey: Journey }) {
  return (
    <CaseMobileFrame
      stage={STAGES.journey}
      title="Tu recorrido y"
      highlight="reflexión"
      subtitle="Recorrido completo"
    >
      <CasePhoto />
      <MobileCard>
        <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">Tu recorrido</h2>
        <ol className="relative flex w-full flex-col gap-3">
          <span aria-hidden="true" className="absolute top-1 bottom-1 left-[15px] w-0.5 bg-brand-blue" />
          {journey.steps.map((step) => (
            <li key={`${step.mark}-${step.title}`} className="relative flex w-full items-center gap-3">
              <span
                aria-hidden="true"
                className="flex size-8 shrink-0 items-center justify-center self-start rounded-full bg-brand-pale font-display text-sm leading-[19px] font-bold text-indigo"
              >
                {step.mark}
              </span>
              <span className="flex min-w-px flex-1 flex-col gap-1">
                <span className="font-display text-lg leading-[26px] font-bold text-brand-deep">
                  {step.title}
                </span>
                <span className="text-sm leading-5 text-brand-stone">{step.text}</span>
                {step.detail && <DecisionDetailList detail={step.detail} compact />}
              </span>
            </li>
          ))}
        </ol>
      </MobileCard>
      {journey.consequences.length > 0 && (
        <MobileCard>
          <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">
            Consecuencias de tus decisiones
          </h2>
          <ConsequenceList consequences={journey.consequences} compact explained />
        </MobileCard>
      )}
      <MobileCard>
        <div className="flex w-full items-center gap-3 p-1">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-pale text-brand-blue">
            <Icon name="list" size={26} strokeWidth={2.17} />
          </span>
          <div className="flex min-w-px flex-1 flex-col gap-1.5">
            <h2 className="font-display text-lg leading-[26px] font-bold text-brand-deep">
              Decisiones del caso
            </h2>
            <p className="text-sm leading-5 text-brand-stone">{nextNote(journey)}</p>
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
        <p className="w-full text-base leading-[23px] text-brand-deep">{JOURNEY.question}</p>
        <p className="w-full text-[15px] leading-[21px] text-brand-stone">{NOT_WRITTEN}</p>
        <p className="w-full text-sm leading-5 text-brand-stone">No hay una única forma de analizar el caso.</p>
      </MobileCard>
      <div className="flex w-full flex-col gap-3">
        <p className="w-full text-xs leading-[17px] text-brand-stone">
          {journey.complete ? nextNote(journey) : "En la siguiente etapa podrás comparar lo que aprendiste."}
        </p>
        <Next journey={journey} variant="gradient" />
      </div>
      <div className="w-full p-4">
        <NukyoTip state={journey.complete ? "wink" : "idle"}>{JOURNEY.tip}</NukyoTip>
      </div>
    </CaseMobileFrame>
  );
}

/**
 * Journey and reflection. There is no free text: the backend keeps no participant text, so the
 * reflection question is only to think about. `journey` comes from the backend; without it, the
 * design's sample steps.
 */
export function JourneyView({ journey = SAMPLE_JOURNEY }: { journey?: Journey }) {
  return <ResponsiveView desktop={<JourneyDesktop journey={journey} />} mobile={<JourneyMobile journey={journey} />} />;
}
