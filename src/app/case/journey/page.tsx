import type { Metadata } from "next";

import { JourneyView } from "@/features/case/JourneyView";

export const metadata: Metadata = {
  title: "Tu recorrido y reflexión",
  description: "Consulta tu recorrido completo y reflexiona sobre cómo tomaste tus decisiones.",
};

export default function JourneyPage() {
  return <JourneyView />;
}
