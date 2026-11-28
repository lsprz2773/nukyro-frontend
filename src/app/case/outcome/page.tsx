import type { Metadata } from "next";

import { OutcomeView } from "@/features/case/OutcomeView";

export const metadata: Metadata = {
  title: "Desenlace del caso",
  description: "Resultado acumulado de tus decisiones y sus efectos.",
};

export default function OutcomePage() {
  return <OutcomeView />;
}
