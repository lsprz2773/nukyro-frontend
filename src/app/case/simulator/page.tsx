import type { Metadata } from "next";
import { Suspense } from "react";

import { SIMULATOR_STATES } from "@/features/case/content";
import { SimulatorView } from "@/features/case/SimulatorView";
import { isPreviewEnabled, resolvePreviewState } from "@/lib/preview";

export const metadata: Metadata = {
  title: "Simulador de decisiones",
  description: "Analiza el dilema, consulta la información de apoyo y confirma tu decisión.",
};

/** Reads `?state=` (development preview only). */
async function PreviewSimulator({
  searchParams,
}: {
  searchParams: PageProps<"/case/simulator">["searchParams"];
}) {
  const { state } = await searchParams;
  const initial = resolvePreviewState(state, SIMULATOR_STATES, "default");
  return <SimulatorView key={initial} initialState={initial} />;
}

export default function SimulatorPage({ searchParams }: PageProps<"/case/simulator">) {
  // TODO(backend): load the current dilemma of the session.
  if (!isPreviewEnabled()) return <SimulatorView />;
  return (
    <Suspense fallback={<SimulatorView />}>
      <PreviewSimulator searchParams={searchParams} />
    </Suspense>
  );
}
