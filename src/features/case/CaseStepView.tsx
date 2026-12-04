"use client";

import { useState, useTransition } from "react";
import { useCaseScenario } from "./ScenarioContext";

import { Icon } from "@/components/icons/Icon";
import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { Button } from "@/components/ui/Button";
import { StageBanner } from "@/components/ui/StageBanner";
import { TipBubble } from "@/components/ui/TipBubble";
import type { NukyoState } from "@/lib/nukyo";
import { NUKYO_BUSY, NUKYO_ERROR, nukyoForNode } from "@/lib/nukyo-state";

import { continueCase } from "./actions";
import { CardHeading, CaseDesktopFrame, CaseMobileFrame, CasePhoto } from "./CaseLayout";
import { STAGES } from "./content";
import type { CaseNode } from "./dilemma";

/**
 * A node of the case that is not a decision: an `info` node (more of the story) or an `event`
 * (something that happened because of the decisions). Not in the Figma design: it reuses the
 * simulator's layout. "Continuar" leaves the node (`advance`) and the backend says what follows.
 */

const COPY = {
  event: {
    eyebrow: "ALGO OCURRIÓ EN EL CASO",
    tip: "Lo que ocurre ahora tiene relación con decisiones anteriores.",
  },
  info: {
    eyebrow: "SIMULADOR",
    tip: "Lee con calma antes de continuar.",
  },
} as const;

interface Step {
  node: CaseNode;
  copy: (typeof COPY)[keyof typeof COPY];
  pending: boolean;
  error?: string;
  nukyo: NukyoState;
  next: () => void;
}

function useStep(node: CaseNode): Step {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  return {
    node,
    copy: node.type === "event" ? COPY.event : COPY.info,
    pending,
    error,
    nukyo: error ? NUKYO_ERROR : pending ? NUKYO_BUSY : nukyoForNode(node.type),
    next() {
      setError(undefined);
      startTransition(async () => {
        const result = await continueCase({ sessionId: node.sessionId, nodeKey: node.nodeKey });
        if (result?.formError) setError(result.formError);
      });
    },
  };
}

function StepError({ step }: { step: Step }) {
  return (
    <p role="alert" className="w-full text-sm font-semibold text-brand-deep empty:hidden">
      {step.error ?? ""}
    </p>
  );
}

function ContinueButton({ step, variant }: { step: Step; variant: "primary" | "gradient" }) {
  return (
    <Button variant={variant} onClick={step.next} disabled={step.pending} aria-busy={step.pending}>
      {step.pending ? "Continuando…" : "Continuar"}
    </Button>
  );
}

export function CaseStepDesktop({ step }: { step: Step }) {
  const { image } = useCaseScenario();
  return (
    <CaseDesktopFrame title="Simulador de decisiones" stage={STAGES.simulator}>
      <ViewCard width={920}>
        <StageBanner image={image} nukyo={step.nukyo} />
        <TipBubble className="max-w-[682px]">{step.copy.tip}</TipBubble>
        <CardHeading eyebrow={step.copy.eyebrow} title={step.node.title}>
          {step.node.body}
        </CardHeading>
        {step.node.type === "event" && (
          <p className="flex w-full items-start gap-3 rounded-xl bg-tint py-3.5 pr-[18px] pl-4 text-[15px] leading-[22px] text-brand-deep">
            <Icon name="info" size={20} className="mt-px shrink-0 text-brand-blue" />
            Al terminar el caso podrás ver qué decisiones llevaron a este momento.
          </p>
        )}
        <StepError step={step} />
        <div className="flex w-full items-center justify-end">
          <ContinueButton step={step} variant="primary" />
        </div>
      </ViewCard>
    </CaseDesktopFrame>
  );
}

export function CaseStepMobile({ step }: { step: Step }) {
  return (
    <CaseMobileFrame
      stage={STAGES.simulator}
      title="Simulador de"
      highlight="decisiones"
      subtitle={step.node.type === "event" ? "Algo ocurrió en el caso" : undefined}
    >
      <CasePhoto />
      <section className="flex w-full flex-col gap-2 rounded-xl border border-[#c9c7dd] bg-white p-4">
        <p className="text-xs leading-[17px] font-bold text-brand-blue">{step.copy.eyebrow}</p>
        <h2 className="font-display text-xl leading-7 font-bold text-brand-deep">{step.node.title}</h2>
        <p className="text-base leading-[23px] text-brand-stone">{step.node.body}</p>
      </section>
      <StepError step={step} />
      <ContinueButton step={step} variant="gradient" />
      <NukyoTip state={step.nukyo}>{step.copy.tip}</NukyoTip>
    </CaseMobileFrame>
  );
}

export function CaseStepView({ node }: { node: CaseNode }) {
  const step = useStep(node);
  return <ResponsiveView desktop={<CaseStepDesktop step={step} />} mobile={<CaseStepMobile step={step} />} />;
}
