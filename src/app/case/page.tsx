import type { Metadata } from "next";

import { CaseIntroView } from "@/features/case/CaseIntroView";

export const metadata: Metadata = {
  title: "Introducción al caso",
  description: "Conoce tu rol, las personas involucradas y tu objetivo en el caso de becas.",
};

export default function CaseIntroPage() {
  return <CaseIntroView />;
}
