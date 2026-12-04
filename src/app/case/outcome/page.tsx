import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { LoadingPage } from "@/components/feedback/PageStatus";
import { OutcomeView } from "@/features/case/OutcomeView";
import { outcomeOf } from "@/features/case/views-data";
import { ScenarioProvider } from "@/features/case/ScenarioContext";
import { ROUTES } from "@/lib/routes";
import { getSessionDetail } from "@/lib/server/case";
import { resumeDestination } from "@/lib/server/final-evaluations";
import { currentSession } from "@/lib/server/journey";

export const metadata: Metadata = {
  title: "Desenlace del caso",
  description: "Resultado acumulado de tus decisiones y sus efectos.",
};

/** The outcome node the current session reached, and the events on its way. */
async function LiveOutcome() {
  await connection();
  const session = await currentSession({ canWriteCookies: false });
  if (!session) redirect(ROUTES.instructions);
  if (session.state !== "outcome_reached" && session.state !== "completed") redirect(await resumeDestination(session));
  const detail = await getSessionDetail(session.id);
  return (
    <ScenarioProvider scenario={session.scenario}>
      <OutcomeView outcome={outcomeOf(detail.current_node, detail.events)} />
    </ScenarioProvider>
  );
}

export default function OutcomePage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <LiveOutcome />
    </Suspense>
  );
}
