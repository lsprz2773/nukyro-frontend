"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { SessionResponse } from "@/lib/server/contracts";

const ScenarioContext = createContext<SessionResponse["scenario"] | null>(null);

export function ScenarioProvider({
  scenario,
  children,
}: {
  scenario: SessionResponse["scenario"];
  children: ReactNode;
}) {
  return <ScenarioContext.Provider value={scenario}>{children}</ScenarioContext.Provider>;
}

export function useCaseScenario() {
  const scenario = useContext(ScenarioContext);
  const isPilot = !scenario || scenario.key === "DEMO-BECAS";
  return {
    title: scenario?.title ?? "Caso de becas",
    introduction: scenario?.introduction,
    isPilot,
    image: isPilot ? "/images/case-scholarship.png" : undefined,
  };
}
