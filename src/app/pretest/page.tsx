import type { Metadata } from "next";
import { Suspense } from "react";

import { PRETEST_STATES } from "@/features/pretest/content";
import { PretestView } from "@/features/pretest/PretestView";
import { isPreviewEnabled, resolvePreviewState } from "@/lib/preview";

export const metadata: Metadata = {
  title: "Evaluación inicial",
  description: "Responde según tus conocimientos actuales antes de conocer el caso.",
};

/** Reads `?state=` (development preview only). */
async function PreviewPretest({
  searchParams,
}: {
  searchParams: PageProps<"/pretest">["searchParams"];
}) {
  const { state } = await searchParams;
  const initial = resolvePreviewState(state, PRETEST_STATES, "question");
  return <PretestView key={initial} initialState={initial} />;
}

export default function PretestPage({ searchParams }: PageProps<"/pretest">) {
  // TODO(backend): resume the saved answers of the session.
  if (!isPreviewEnabled()) return <PretestView />;
  return (
    <Suspense fallback={<PretestView />}>
      <PreviewPretest searchParams={searchParams} />
    </Suspense>
  );
}
