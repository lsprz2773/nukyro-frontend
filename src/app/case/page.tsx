import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { LoadingPage } from "@/components/feedback/PageStatus";
import { CaseIntroView } from "@/features/case/CaseIntroView";
import { ROUTES } from "@/lib/routes";
import { currentSession } from "@/lib/server/journey";

export const metadata: Metadata = {
  title: "Introducción al caso",
  description: "Conoce tu rol, las personas involucradas y tu objetivo en el caso de becas.",
};

/**
 * The case of the current session. Without a session the participant starts from the
 * instructions; with the pretest still pending, from the pretest.
 */
async function LiveCaseIntro() {
  await connection();
  const session = await currentSession({ canWriteCookies: false });
  if (!session) redirect(ROUTES.instructions);
  if (session.state === "started") redirect(ROUTES.pretest);
  const atIntro = session.current_node.type === "intro";
  return (
    <CaseIntroView
      intro={{
        sessionId: session.id,
        context: session.scenario.introduction,
        introNodeKey: atIntro ? session.current_node.key : null,
      }}
    />
  );
}

export default function CaseIntroPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <LiveCaseIntro />
    </Suspense>
  );
}
