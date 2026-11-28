import type { Metadata } from "next";

import { TransferView } from "@/features/transfer/TransferView";

export const metadata: Metadata = {
  title: "Aplica lo aprendido",
  description: "Responde a cinco situaciones nuevas con los principios del caso de becas.",
};

export default function TransferPage() {
  // TODO(backend): load the situations and the saved answers of the session.
  return <TransferView />;
}
