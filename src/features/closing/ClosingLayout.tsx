"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { DesktopFrame } from "@/components/layout/DesktopFrame";
import { MobileFrame } from "@/components/layout/MobileFrame";
import { MobileHeading } from "@/components/layout/ViewCard";
import { MobileStageProgress, StageProgress } from "@/components/ui/StageProgress";
import { CASE_RAIL } from "@/features/case/CaseLayout";
import { ROUTES } from "@/lib/routes";

/** Stages of the closing views (Figma "Etapa 10/11/12 de 12"). */
export const CLOSING_STAGES = { posttest: 10, transfer: 11, summary: 12, total: 12 } as const;

/**
 * Desktop frame of the closing views (postest, transferencia y resumen): case rail with
 * "Progreso" active, header and stage progress.
 */
export function ClosingDesktopFrame({
  eyebrow,
  title,
  stage,
  children,
}: {
  eyebrow: string;
  title: string;
  stage: number;
  children: ReactNode;
}) {
  const router = useRouter();
  return (
    <DesktopFrame
      rail={{
        items: [...CASE_RAIL],
        active: "progress",
        // "Contexto" has no panel in these views: it opens the case introduction.
        onAction: (id) => id === "context" && router.push(ROUTES.caseIntro),
      }}
      eyebrow={eyebrow}
      title={title}
      aside={<StageProgress stage={stage} total={CLOSING_STAGES.total} />}
    >
      {children}
    </DesktopFrame>
  );
}

/** Mobile frame of the closing views: breadcrumb, progress and a title with a highlighted word. */
export function ClosingMobileFrame({
  navigation,
  stage,
  title,
  highlight,
  subtitle,
  children,
}: {
  /** Breadcrumb of the navigation tag ("Evaluación  /  Postest"). */
  navigation: string;
  stage: number;
  title: string;
  highlight: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <MobileFrame navigation={<span className="whitespace-pre-wrap">{navigation}</span>}>
      <div className="flex w-full flex-col gap-2">
        <MobileStageProgress stage={stage} total={CLOSING_STAGES.total} />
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
