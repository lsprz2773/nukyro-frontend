import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";

import { LoadingPage } from "@/components/feedback/PageStatus";
import { TRANSFER_STATES } from "@/features/transfer/content";
import { TransferView } from "@/features/transfer/TransferView";
import { isPreviewEnabled, resolvePreviewState } from "@/lib/preview";
import { loadFinalEvaluation } from "@/lib/server/final-evaluations";

export const metadata: Metadata = {
  title: "Aplica lo aprendido",
  description: "Responde a situaciones nuevas con los principios del caso de becas.",
};

type SearchParams = PageProps<"/transfer">["searchParams"];

/**
 * The transfer evaluation of the current session, with the answers saved so far. `?state=`
 * (development preview) shows the sample situations.
 */
async function LiveTransfer({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  if (isPreviewEnabled()) {
    const { state } = await searchParams;
    if (state !== undefined) {
      const initial = resolvePreviewState(state, TRANSFER_STATES, "situation");
      return <TransferView key={initial} initialState={initial} />;
    }
  }
  const data = await loadFinalEvaluation("transfer");
  return <TransferView key={data.sessionId} data={data} />;
}

export default function TransferPage({ searchParams }: PageProps<"/transfer">) {
  return (
    <Suspense fallback={<LoadingPage />}>
      <LiveTransfer searchParams={searchParams} />
    </Suspense>
  );
}
