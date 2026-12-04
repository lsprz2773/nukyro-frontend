import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { LoadingPage } from "@/components/feedback/PageStatus";
import { PosttestView } from "@/features/posttest/PosttestView";
import { loadFinalEvaluation } from "@/lib/server/final-evaluations";

export const metadata: Metadata = {
  title: "Comprensión causal",
  description: "Relaciona lo que ocurrió en el caso con las decisiones que lo causaron.",
};

/**
 * The causal understanding evaluation of the current session. It has no Figma view: it uses the
 * postest design. Without questions for this path, the backend has none and the summary follows.
 */
async function LiveCausal() {
  await connection();
  const data = await loadFinalEvaluation("causal");
  return <PosttestView key={data.sessionId} kind="causal" data={data} />;
}

export default function CausalPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <LiveCausal />
    </Suspense>
  );
}
