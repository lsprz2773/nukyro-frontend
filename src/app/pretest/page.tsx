import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { LoadingPage } from "@/components/feedback/PageStatus";
import { PRETEST_STATES } from "@/features/pretest/content";
import { PretestView } from "@/features/pretest/PretestView";
import { isPreviewEnabled, resolvePreviewState } from "@/lib/preview";
import { ROUTES } from "@/lib/routes";
import { getAssessment } from "@/lib/server/assessments";
import { currentSession } from "@/lib/server/journey";

export const metadata: Metadata = {
  title: "Evaluación inicial",
  description: "Responde según tus conocimientos actuales antes de conocer el caso.",
};

type SearchParams = PageProps<"/pretest">["searchParams"];

/**
 * The pretest of the current session, with the answers saved so far. Without a session the
 * participant starts from the instructions. `?state=` (development preview) shows the samples.
 */
async function LivePretest({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  if (isPreviewEnabled()) {
    const { state } = await searchParams;
    if (state !== undefined) {
      const initial = resolvePreviewState(state, PRETEST_STATES, "question");
      return <PretestView key={initial} initialState={initial} />;
    }
  }
  const session = await currentSession({ canWriteCookies: false });
  if (!session) redirect(ROUTES.instructions);
  const data = await getAssessment(session.id, "pretest");
  return <PretestView key={session.id} data={{ ...data, scenarioTitle: session.scenario.title, scenarioKey: session.scenario.key }} />;
}

export default function PretestPage({ searchParams }: PageProps<"/pretest">) {
  return (
    <Suspense fallback={<LoadingPage />}>
      <LivePretest searchParams={searchParams} />
    </Suspense>
  );
}
