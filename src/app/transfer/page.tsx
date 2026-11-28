import type { Metadata } from "next";
import { Suspense } from "react";

import { TRANSFER_STATES } from "@/features/transfer/content";
import { TransferView } from "@/features/transfer/TransferView";
import { isPreviewEnabled, resolvePreviewState } from "@/lib/preview";

export const metadata: Metadata = {
  title: "Aplica lo aprendido",
  description: "Responde a cinco situaciones nuevas con los principios del caso de becas.",
};

/** Reads `?state=` (development preview only). */
async function PreviewTransfer({ searchParams }: { searchParams: PageProps<"/transfer">["searchParams"] }) {
  const { state } = await searchParams;
  const initial = resolvePreviewState(state, TRANSFER_STATES, "situation");
  return <TransferView key={initial} initialState={initial} />;
}

export default function TransferPage({ searchParams }: PageProps<"/transfer">) {
  // TODO(backend): load the situations and the saved answers of the session.
  if (!isPreviewEnabled()) return <TransferView />;
  return (
    <Suspense fallback={<TransferView />}>
      <PreviewTransfer searchParams={searchParams} />
    </Suspense>
  );
}
