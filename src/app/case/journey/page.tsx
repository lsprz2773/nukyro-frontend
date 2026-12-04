import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { LoadingPage } from "@/components/feedback/PageStatus";
import { JourneyView } from "@/features/case/JourneyView";
import { journeyBeforeSummary, journeyFromSummary } from "@/features/case/views-data";
import { ScenarioProvider } from "@/features/case/ScenarioContext";
import { ROUTES } from "@/lib/routes";
import { getSessionDetail, getSummary } from "@/lib/server/case";
import { resumeDestination } from "@/lib/server/final-evaluations";
import { currentSession } from "@/lib/server/journey";

export const metadata: Metadata = {
  title: "Tu recorrido y reflexión",
  description: "Consulta tu recorrido completo y reflexiona sobre cómo tomaste tus decisiones.",
};

/**
 * The journey of the current session: the decisions with their feedback once the final
 * evaluations are sent (`GET /summary`), and before that what happened in the case.
 */
async function LiveJourney() {
  await connection();
  const session = await currentSession({ canWriteCookies: false });
  if (!session) redirect(ROUTES.instructions);
  if (session.state === "completed") {
    return (
      <ScenarioProvider scenario={session.scenario}>
        <JourneyView journey={journeyFromSummary(await getSummary(session.id))} />
      </ScenarioProvider>
    );
  }
  if (session.state !== "outcome_reached") redirect(await resumeDestination(session));
  const detail = await getSessionDetail(session.id);
  return (
    <ScenarioProvider scenario={session.scenario}>
      <JourneyView journey={journeyBeforeSummary(detail.events, detail.current_node)} />
    </ScenarioProvider>
  );
}

export default function JourneyPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <LiveJourney />
    </Suspense>
  );
}
