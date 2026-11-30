import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { LoadingPage } from "@/components/feedback/PageStatus";
import { PosttestView } from "@/features/posttest/PosttestView";
import { loadFinalEvaluation } from "@/lib/server/final-evaluations";

export const metadata: Metadata = {
  title: "Postest",
  description: "Responde según lo aprendido durante el caso de becas.",
};

/** The postest of the current session, with the answers saved so far. */
async function LivePosttest() {
  await connection();
  const data = await loadFinalEvaluation("posttest");
  return <PosttestView key={data.sessionId} kind="posttest" data={data} />;
}

export default function PosttestPage() {
  return (
    <Suspense fallback={<LoadingPage />}>
      <LivePosttest />
    </Suspense>
  );
}
