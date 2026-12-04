"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { useCaseScenario } from "./ScenarioContext";

import { DesktopFrame } from "@/components/layout/DesktopFrame";
import { MobileFrame } from "@/components/layout/MobileFrame";
import { MobileHeading } from "@/components/layout/ViewCard";
import { MobileStageProgress, StageProgress } from "@/components/ui/StageProgress";

import { STAGES } from "./content";
import { ContextPanel } from "./SimulatorOverlays";

export const CASE_RAIL = ["home", "case", "context", "progress", "help"] as const;

/** Desktop frame of the case views: rail with "Contexto", case title and progress. */
export function CaseDesktopFrame({
  title,
  stage,
  onContext,
  children,
}: {
  title: string;
  stage: number;
  /** "Contexto" in the rail. */
  onContext?: () => void;
  children: ReactNode;
}) {
  const scenario = useCaseScenario();
  // Views without their own context panel (introduction, outcome, journey) open this one.
  const [contextOpen, setContextOpen] = useState(false);
  return (
    <DesktopFrame
      rail={{
        items: [...CASE_RAIL],
        active: "case",
        onAction: () => (onContext ? onContext() : setContextOpen(true)),
      }}
      eyebrow={scenario.title}
      title={title}
      aside={<StageProgress stage={stage} total={STAGES.total} />}
    >
      {children}
      {!onContext && <ContextPanel open={contextOpen} onClose={() => setContextOpen(false)} backLabel="Volver" text={scenario.introduction} />}
    </DesktopFrame>
  );
}

/** Mobile frame of the case views: breadcrumb tag, progress and a title with a highlighted word. */
export function CaseMobileFrame({
  stage,
  title,
  highlight,
  subtitle,
  children,
}: {
  stage: number;
  title: string;
  highlight: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const scenario = useCaseScenario();
  return (
    <MobileFrame navigation={scenario.title}>
      <div className="flex w-full flex-col gap-2">
        <MobileStageProgress stage={stage} total={STAGES.total} />
        <MobileHeading
          title={
            <>
              {title} <span className="text-transparent">{highlight}</span>
            </>
          }
          subtitle={subtitle}
        />
      </div>
      {children}
    </MobileFrame>
  );
}

/**
 * "Fotografía · Caso de becas" of the mobile case views: Figma stretches the picture to 107 % of
 * the width and the full height, which shows the calculator at the bottom of the photo.
 */
export function CasePhoto() {
  const { image } = useCaseScenario();
  if (!image) return null;
  return (
    <div className="relative h-[120px] w-full overflow-hidden rounded-2xl">
      <div className="absolute inset-y-0 left-0 w-[107.13%]">
        <Image src={image} alt="" fill sizes="384px" className="object-fill" />
      </div>
    </div>
  );
}

/** Title line of the desktop cards ("Efectos sobre el caso", "Tu recorrido"…). */
export function BlockTitle({ children }: { children: ReactNode }) {
  return <h3 className="w-full text-lg font-semibold text-brand-deep">{children}</h3>;
}

/** Eyebrow, title and text of the desktop card. */
export function CardHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex w-full flex-col items-center gap-2 text-center">
      <p className="w-full text-[13px] font-semibold tracking-[0.78px] text-brand-blue">{eyebrow}</p>
      <h2 className="w-full font-display text-[30px] leading-[38px] font-bold text-brand-deep">
        {title}
      </h2>
      <p className="w-full text-[17px] leading-[26px] text-body">{children}</p>
    </div>
  );
}
