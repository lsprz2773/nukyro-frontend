import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { LoadingPage } from "@/components/feedback/PageStatus";
import { CaseStepView } from "@/features/case/CaseStepView";
import { SIMULATOR_STATES } from "@/features/case/content";
import { caseNodeOf, dilemmaOf, supportOf } from "@/features/case/dilemma";
import { SimulatorView } from "@/features/case/SimulatorView";
import { isPreviewEnabled, resolvePreviewState } from "@/lib/preview";
import { ScenarioProvider } from "@/features/case/ScenarioContext";
import { ROUTES } from "@/lib/routes";
import { getSessionDetail } from "@/lib/server/case";
import { resumeDestination } from "@/lib/server/final-evaluations";
import { currentSession } from "@/lib/server/journey";

export const metadata: Metadata = {
  title: "Simulador de decisiones",
  description: "Analiza el dilema, consulta la información de apoyo y confirma tu decisión.",
};

type SearchParams = PageProps<"/case/simulator">["searchParams"];

/**
 * The node the current session is on: a decision (the simulator), or an `info` or `event` node
 * (the step view). Before the case starts it goes to the introduction or the pretest, and after
 * the outcome to the outcome. `?state=` (development preview) shows the design's sample dilemma.
 */
async function LiveSimulator({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  if (isPreviewEnabled()) {
    const { state } = await searchParams;
    if (state !== undefined) {
      const initial = resolvePreviewState(state, SIMULATOR_STATES, "default");
      return <SimulatorView key={initial} initialState={initial} />;
    }
  }
  const session = await currentSession({ canWriteCookies: false });
  if (!session) redirect(ROUTES.instructions);
  if (session.state !== "in_scenario") redirect(await resumeDestination(session));
  const detail = await getSessionDetail(session.id);
  const node = caseNodeOf(detail);
  switch (detail.current_node.type) {
    case "intro":
      redirect(ROUTES.caseIntro);
    case "outcome":
      redirect(ROUTES.outcome);
    case "decision": {
      const dilemma = dilemmaOf(detail);
      return (
        <ScenarioProvider scenario={session.scenario}>
          <SimulatorView
            key={node.nodeKey}
            dilemma={dilemma}
            live={{ sessionId: node.sessionId, nodeKey: node.nodeKey }}
            support={supportOf(dilemma, node.events)}
          />
        </ScenarioProvider>
      );
    }
    default:
      return (
        <ScenarioProvider scenario={session.scenario}>
          <CaseStepView key={node.nodeKey} node={node} />
        </ScenarioProvider>
      );
  }
}

export default function SimulatorPage({ searchParams }: PageProps<"/case/simulator">) {
  return (
    <Suspense fallback={<LoadingPage />}>
      <LiveSimulator searchParams={searchParams} />
    </Suspense>
  );
}
