"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { useCaseScenario } from "./ScenarioContext";

import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { StageBanner } from "@/components/ui/StageBanner";
import { TipBubble } from "@/components/ui/TipBubble";
import type { NukyoState } from "@/lib/nukyo";
import { NUKYO_BUSY, NUKYO_ERROR, NUKYO_IDLE } from "@/lib/nukyo-state";
import { ROUTES } from "@/lib/routes";

import { startCase } from "./actions";
import { CardHeading, CaseDesktopFrame, CaseMobileFrame, CasePhoto } from "./CaseLayout";
import { INTRO, STAGES } from "./content";

/** The case of the current session, from the backend. */
export interface CaseIntro {
  sessionId: string;
  /** `scenario.introduction`: the context of the case. */
  context: string;
  /** Key of the current node while it is still the `intro`; `null` once the case started. */
  introNodeKey: string | null;
}

interface CaseStart {
  context: string;
  pending: boolean;
  error?: string;
  nukyo: NukyoState;
  /** "Comenzar caso" leaves the intro node; otherwise it is a link to the simulator. */
  start?: () => void;
}

/**
 * "Comenzar caso". With the backend it leaves the `intro` node (Server Action `startCase`); once
 * the case started, or in the preview, it only goes to the simulator.
 */
function useCaseStart(intro?: CaseIntro): CaseStart {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const nukyo = pending ? NUKYO_BUSY : error ? NUKYO_ERROR : NUKYO_IDLE;
  const context = intro?.context || INTRO.context;
  if (!intro?.introNodeKey) return { context, pending, error, nukyo };
  const { sessionId, introNodeKey } = intro;
  return {
    context,
    pending,
    error,
    nukyo,
    start() {
      setError(undefined);
      startTransition(async () => {
        // On success the action redirects to the simulator.
        const result = await startCase({ sessionId, nodeKey: introNodeKey });
        if (result?.formError) setError(result.formError);
      });
    },
  };
}

function StartButton({ start, variant }: { start: CaseStart; variant: "primary" | "gradient" }) {
  if (!start.start) {
    return (
      <ButtonLink href={ROUTES.simulator} variant={variant}>
        Comenzar caso
      </ButtonLink>
    );
  }
  return (
    <Button variant={variant} onClick={start.start} disabled={start.pending} aria-busy={start.pending}>
      {start.pending ? "Preparando el caso…" : "Comenzar caso"}
    </Button>
  );
}

function StartError({ start }: { start: CaseStart }) {
  return (
    <p role="alert" className="w-full text-sm font-semibold text-brand-deep empty:hidden">
      {start.error ?? ""}
    </p>
  );
}

/** Figma 279:395 · "Vista 04 — Introducción al caso" (desktop). */
export function CaseIntroDesktop({ start }: { start: CaseStart }) {
  const scenario = useCaseScenario();
  return (
    <CaseDesktopFrame title="Introducción al caso" stage={STAGES.intro}>
      <ViewCard width={920}>
        <StageBanner image={scenario.image} nukyo={start.nukyo} />
        <TipBubble className="max-w-[682px]">{INTRO.tip}</TipBubble>
        <CardHeading eyebrow="SIMULADOR" title="Introducción al caso">
          {start.context}
        </CardHeading>
        {scenario.isPilot && <ul className="flex w-full items-start gap-4">
          {INTRO.keys.map((key) => (
            <FeatureCard key={key.title} icon={key.icon} title={key.title}>
              {key.text}
            </FeatureCard>
          ))}
        </ul>}
        <StartError start={start} />
        <div className="flex w-full items-center justify-end">
          <StartButton start={start} variant="primary" />
        </div>
      </ViewCard>
    </CaseDesktopFrame>
  );
}

/** Figma 180:3559 · "Móvil · Vista 04 — Introducción al caso". */
export function CaseIntroMobile({ start }: { start: CaseStart }) {
  const scenario = useCaseScenario();
  return (
    <CaseMobileFrame stage={STAGES.intro} title="Introducción al" highlight="caso">
      <CasePhoto />
      <section className="flex w-full items-center gap-[7px] rounded-2xl border border-[#c9c7dd] bg-white py-2.5 pr-2.5 pl-4">
        <Image src="/images/activity-analyze.png" alt="" width={21} height={21} className="shrink-0" />
        <div className="flex min-w-px flex-1 flex-col gap-3 p-1 text-brand-deep">
          <h2 className="font-display text-lg leading-[26px] font-bold">Contexto:</h2>
          <p className="text-base leading-[23px]">{start.context}</p>
        </div>
      </section>
      {scenario.isPilot && <ul className="flex w-full flex-col gap-3 pt-4">
        {INTRO.keys.map((key) => (
          <li
            key={key.title}
            className="flex w-full items-start gap-3 rounded-2xl border border-[#c9c7dd] bg-white p-4"
          >
            <span className={`flex size-12 shrink-0 items-center rounded-xl p-1 ${key.mobile.tone}`}>
              <Image src={key.mobile.image} alt="" width={40} height={40} />
            </span>
            <span className="flex min-w-px flex-1 flex-col gap-[11px] text-black">
              <span className="font-display text-xl leading-7 font-bold">{key.title}</span>
              <span className="text-base leading-[23px]">{key.text}</span>
            </span>
          </li>
        ))}
      </ul>}
      <div className="flex w-full flex-col gap-3 pt-4">
        <NukyoTip state={start.nukyo}>{INTRO.tip}</NukyoTip>
        <StartError start={start} />
        <StartButton start={start} variant="gradient" />
      </div>
    </CaseMobileFrame>
  );
}

/**
 * Introduction to the case. `intro` comes from the current session of the backend; without it
 * (development preview) the copy of the design is shown and the button is a plain link.
 */
export function CaseIntroView({ intro }: { intro?: CaseIntro }) {
  const start = useCaseStart(intro);
  return <ResponsiveView desktop={<CaseIntroDesktop start={start} />} mobile={<CaseIntroMobile start={start} />} />;
}
