import type { Metadata } from "next";
import { Suspense } from "react";

import { INSTRUCTIONS_STATES } from "@/features/instructions/content";
import { InstructionsView } from "@/features/instructions/InstructionsView";
import { isPreviewEnabled, resolvePreviewState } from "@/lib/preview";
import { getViewSession } from "@/lib/server/auth";
import { getEntryForInstructions } from "@/lib/server/entry";
import type { SessionSummary } from "@/lib/session-summary";

export const metadata: Metadata = {
  title: "Instrucciones e información previa",
  description: "Cómo se organiza la experiencia y qué información se registra.",
};

type SearchParams = PageProps<"/instructions">["searchParams"];

/** The three boxes show until this browser's participant (or the account) has accepted them. */
function needsAcceptance(session: SessionSummary): boolean {
  if (session.status === "participant") return false;
  if (session.status === "user") return !session.hasParticipant;
  return true;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/**
 * Reads the notice in force and the session (request time, so it streams behind `<Suspense>`).
 * `?new=1` comes from "Comenzar nueva sesión"; `?state=` is the development preview.
 */
async function LiveInstructions({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [session, { notice, scenarios }] = await Promise.all([getViewSession(), getEntryForInstructions()]);
  const initial = isPreviewEnabled()
    ? resolvePreviewState(params.state, INSTRUCTIONS_STATES, "overview")
    : "overview";
  return (
    <InstructionsView
      key={initial}
      initialState={initial}
      notice={notice}
      scenarios={scenarios}
      needsAcceptance={needsAcceptance(session)}
      forceNew={first(params.new) === "1"}
    />
  );
}

export default function InstructionsPage({ searchParams }: PageProps<"/instructions">) {
  return (
    <Suspense fallback={<InstructionsView loading />}>
      <LiveInstructions searchParams={searchParams} />
    </Suspense>
  );
}
