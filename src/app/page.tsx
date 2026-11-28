import type { Metadata } from "next";
import { Suspense } from "react";

import { WELCOME_STATES } from "@/features/welcome/session";
import { WelcomeView } from "@/features/welcome/WelcomeView";
import { isPreviewEnabled, resolvePreviewState } from "@/lib/preview";

export const metadata: Metadata = {
  title: { absolute: "Nukyro · Simulación educativa" },
  description:
    "Explora situaciones del desarrollo de software, toma decisiones y descubre sus consecuencias en el caso de becas.",
};

/** Reads `?state=` (development preview only) and renders that state. */
async function PreviewWelcome({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const { state } = await searchParams;
  const initial = resolvePreviewState(state, WELCOME_STATES, "none");
  return <WelcomeView key={initial} initialState={initial} />;
}

export default function WelcomePage({ searchParams }: PageProps<"/">) {
  // TODO(backend): the session state will come from the API instead of `none`.
  if (!isPreviewEnabled()) return <WelcomeView />;
  return (
    <Suspense fallback={<WelcomeView />}>
      <PreviewWelcome searchParams={searchParams} />
    </Suspense>
  );
}
