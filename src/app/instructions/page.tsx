import type { Metadata } from "next";
import { Suspense } from "react";

import { INSTRUCTIONS_STATES } from "@/features/instructions/content";
import { InstructionsView } from "@/features/instructions/InstructionsView";
import { isPreviewEnabled, resolvePreviewState } from "@/lib/preview";

export const metadata: Metadata = {
  title: "Instrucciones e información previa",
  description: "Cómo se organiza la experiencia y qué información se registra.",
};

/** Reads `?state=` (development preview only). */
async function PreviewInstructions({
  searchParams,
}: {
  searchParams: PageProps<"/instructions">["searchParams"];
}) {
  const { state } = await searchParams;
  const initial = resolvePreviewState(state, INSTRUCTIONS_STATES, "overview");
  return <InstructionsView key={initial} initialState={initial} />;
}

export default function InstructionsPage({ searchParams }: PageProps<"/instructions">) {
  if (!isPreviewEnabled()) return <InstructionsView />;
  return (
    <Suspense fallback={<InstructionsView />}>
      <PreviewInstructions searchParams={searchParams} />
    </Suspense>
  );
}
