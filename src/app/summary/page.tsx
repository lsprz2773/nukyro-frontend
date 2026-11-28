import type { Metadata } from "next";
import { Suspense } from "react";

import { SUMMARY_STATES } from "@/features/summary/content";
import { SummaryView } from "@/features/summary/SummaryView";
import { isPreviewEnabled, resolvePreviewState } from "@/lib/preview";

export const metadata: Metadata = {
  title: "Tu aprendizaje",
  description: "Resumen de resultados del caso de becas.",
};

/** Reads `?state=` (development preview only). */
async function PreviewSummary({ searchParams }: { searchParams: PageProps<"/summary">["searchParams"] }) {
  const { state } = await searchParams;
  const initial = resolvePreviewState(state, SUMMARY_STATES, "available");
  return <SummaryView key={initial} initialState={initial} />;
}

export default function SummaryPage({ searchParams }: PageProps<"/summary">) {
  // TODO(backend): load the results of the session.
  if (!isPreviewEnabled()) return <SummaryView />;
  return (
    <Suspense fallback={<SummaryView />}>
      <PreviewSummary searchParams={searchParams} />
    </Suspense>
  );
}
