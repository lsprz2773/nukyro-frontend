"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ROUTES } from "@/lib/routes";

import type { DecisionLetter, SimulatorState } from "./content";

export type SimulatorPanel = "context" | "support" | "confirm";

export interface Simulator {
  selected: DecisionLetter | undefined;
  panel: SimulatorPanel | null;
  select: (letter: DecisionLetter) => void;
  open: (panel: SimulatorPanel) => void;
  close: () => void;
  /** "Confirmar y continuar": records the decision and shows the outcome. */
  confirm: () => void;
}

/** State of the decision simulator, shared by the desktop and mobile layouts. */
export function useSimulator(initial: SimulatorState = "default"): Simulator {
  const router = useRouter();
  // Every Figma frame after "Simulador de decisiones" shows option B selected.
  const [selected, setSelected] = useState<DecisionLetter | undefined>(
    initial === "default" || initial === "context" ? undefined : "B",
  );
  const [panel, setPanel] = useState<SimulatorPanel | null>(
    initial === "context" || initial === "support" || initial === "confirm" ? initial : null,
  );

  return {
    selected,
    panel,
    select: setSelected,
    open(next) {
      if (next === "confirm" && !selected) return;
      setPanel(next);
    },
    close: () => setPanel(null),
    confirm() {
      // TODO(backend): save the decision (it cannot be changed afterwards).
      setPanel(null);
      router.push(ROUTES.outcome);
    },
  };
}
