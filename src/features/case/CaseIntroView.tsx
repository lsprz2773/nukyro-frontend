"use client";

import Image from "next/image";

import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { ButtonLink } from "@/components/ui/Button";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { StageBanner } from "@/components/ui/StageBanner";
import { TipBubble } from "@/components/ui/TipBubble";
import { ROUTES } from "@/lib/routes";

import { CardHeading, CaseDesktopFrame, CaseMobileFrame, CasePhoto } from "./CaseLayout";
import { INTRO, STAGES } from "./content";

/** Figma 279:395 · "Vista 04 — Introducción al caso" (desktop). */
export function CaseIntroDesktop() {
  return (
    <CaseDesktopFrame title="Introducción al caso" stage={STAGES.intro}>
      <ViewCard width={920}>
        {/* TODO(backend): Nukyo state is fixed until real progress drives it. */}
        <StageBanner image="/images/case-scholarship.png" nukyo="idle" />
        <TipBubble className="max-w-[682px]">{INTRO.tip}</TipBubble>
        <CardHeading eyebrow="SIMULADOR · CASO DE BECAS" title="Introducción al caso">
          {INTRO.context}
        </CardHeading>
        <ul className="flex w-full items-start gap-4">
          {INTRO.keys.map((key) => (
            <FeatureCard key={key.title} icon={key.icon} title={key.title}>
              {key.text}
            </FeatureCard>
          ))}
        </ul>
        <div className="flex w-full items-center justify-end">
          <ButtonLink href={ROUTES.simulator}>Comenzar caso</ButtonLink>
        </div>
      </ViewCard>
    </CaseDesktopFrame>
  );
}

/** Figma 180:3559 · "Móvil · Vista 04 — Introducción al caso". */
export function CaseIntroMobile() {
  return (
    <CaseMobileFrame stage={STAGES.intro} title="Introducción al" highlight="caso">
      <CasePhoto />
      <section className="flex w-full items-center gap-[7px] rounded-2xl border border-[#c9c7dd] bg-white py-2.5 pr-2.5 pl-4">
        <Image src="/images/activity-analyze.png" alt="" width={21} height={21} className="shrink-0" />
        <div className="flex min-w-px flex-1 flex-col gap-3 p-1 text-brand-deep">
          <h2 className="font-display text-lg leading-[26px] font-bold">Contexto:</h2>
          <p className="text-base leading-[23px]">{INTRO.context}</p>
        </div>
      </section>
      <ul className="flex w-full flex-col gap-3 pt-4">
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
      </ul>
      <div className="flex w-full flex-col gap-3 pt-4">
        <NukyoTip>{INTRO.tip}</NukyoTip>
        <ButtonLink href={ROUTES.simulator} variant="gradient">
          Comenzar caso
        </ButtonLink>
      </div>
    </CaseMobileFrame>
  );
}

export function CaseIntroView() {
  return <ResponsiveView desktop={<CaseIntroDesktop />} mobile={<CaseIntroMobile />} />;
}
