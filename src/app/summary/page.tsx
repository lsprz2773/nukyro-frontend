import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { LoadingPage } from "@/components/feedback/PageStatus";
import { SUMMARY_STATES, summaryContentOf, type SummaryContent } from "@/features/summary/content";
import { previewSummary } from "@/features/summary/preview";
import type { SurveyData } from "@/features/summary/survey";
import { SummaryView } from "@/features/summary/SummaryView";
import { isPreviewEnabled, resolvePreviewState } from "@/lib/preview";
import { ROUTES } from "@/lib/routes";
import { isBackendError } from "@/lib/server/backend";
import { getSummary } from "@/lib/server/case";
import { finalEvaluationStatuses, resumeDestination } from "@/lib/server/final-evaluations";
import { currentSession } from "@/lib/server/journey";
import { getSurvey, isSurveySkipped } from "@/lib/server/survey";

export const metadata: Metadata = {
  title: "Tu aprendizaje",
  description: "Resumen de resultados del caso.",
};

type SearchParams = PageProps<"/summary">["searchParams"];

/**
 * The usefulness survey, when the backend offers it (`available`) and it was not skipped in this
 * browser. It is voluntary: if the backend cannot be asked, the summary shows without it.
 */
async function surveyOf(sessionId: string): Promise<SurveyData | null> {
  if (await isSurveySkipped(sessionId)) return null;
  const survey = await getSurvey(sessionId).catch(() => null);
  if (!survey?.available) return null;
  return {
    sessionId,
    note: survey.note ?? "",
    canSkip: survey.can_skip !== false,
    questions: survey.questions ?? [],
  };
}

/**
 * The summary of the current session: its results once the final evaluations are sent, and
 * before that which of them are still pending (`GET /summary` answers 409).
 */
async function LiveSummary({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  if (isPreviewEnabled()) {
    const { state } = await searchParams;
    if (state !== undefined) {
      const initial = resolvePreviewState(state, SUMMARY_STATES, "available");
      const preview = previewSummary(initial);
      return <SummaryView key={initial} content={preview.content} survey={preview.survey} />;
    }
  }
  const session = await currentSession({ canWriteCookies: false });
  if (!session) redirect(ROUTES.instructions);
  if (session.state !== "outcome_reached" && session.state !== "completed") redirect(await resumeDestination(session));

  let content: SummaryContent;
  try {
    content = summaryContentOf({ status: "results", summary: await getSummary(session.id) });
  } catch (error) {
    if (!isBackendError(error) || error.status !== 409) throw error;
    content = summaryContentOf({ status: "pending", evaluations: await finalEvaluationStatuses(session.id) });
  }
  // The survey is offered only with the session completed, so only next to the results.
  const survey = content.state === "pending" ? null : await surveyOf(session.id);
  return <SummaryView key={session.id} content={content} survey={survey} scenarioTitle={session.scenario.title} scenarioKey={session.scenario.key} />;
}

export default function SummaryPage({ searchParams }: PageProps<"/summary">) {
  return (
    <Suspense fallback={<LoadingPage />}>
      <LiveSummary searchParams={searchParams} />
    </Suspense>
  );
}
