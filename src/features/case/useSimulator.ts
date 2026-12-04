"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import type { NukyoState } from "@/lib/nukyo";
import { NUKYO_ERROR, nukyoForNode } from "@/lib/nukyo-state";
import { ROUTES } from "@/lib/routes";

import { confirmDecision } from "./actions";
import type { DecisionLetter, DecisionOption, Dilemma, SimulatorState } from "./content";

export type SimulatorPanel = "context" | "support" | "confirm";

export interface Simulator {
  dilemma: Dilemma;
  selected: DecisionLetter | undefined;
  option: DecisionOption | undefined;
  /** Keys of the chosen reasons. */
  reasons: readonly string[];
  /** The dilemma asks for at least one reason. */
  needsReasons: boolean;
  /** An option is chosen and, when asked, at least one reason. */
  canConfirm: boolean;
  panel: SimulatorPanel | null;
  /** The decision is being recorded. */
  pending: boolean;
  error?: string;
  nukyo: NukyoState;
  select: (letter: DecisionLetter) => void;
  toggleReason: (key: string, chosen: boolean) => void;
  open: (panel: SimulatorPanel) => void;
  close: () => void;
  /** "Confirmar y continuar": records the decision, which cannot be changed afterwards. */
  confirm: () => void;
}

/** The decision node of the session in the backend, when the simulator is not a preview. */
export interface LiveDecision {
  sessionId: string;
  nodeKey: string;
}

/**
 * State of the decision simulator, shared by the desktop and mobile layouts. With `live` the
 * decision goes to the backend (Server Action `confirmDecision`, which shows what comes next);
 * in the preview it goes to the outcome.
 */
export function useSimulator({
  initial = "default",
  dilemma,
  live,
}: {
  initial?: SimulatorState;
  dilemma: Dilemma;
  live?: LiveDecision;
}): Simulator {
  const router = useRouter();
  // Every Figma frame after "Simulador de decisiones" shows option B selected.
  const [selected, setSelected] = useState<DecisionLetter | undefined>(
    live || initial === "default" || initial === "context" ? undefined : "B",
  );
  const [reasons, setReasons] = useState<string[]>([]);
  const [panel, setPanel] = useState<SimulatorPanel | null>(
    !live && (initial === "context" || initial === "support" || initial === "confirm") ? initial : null,
  );
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const option = dilemma.options.find((item) => item.letter === selected);
  const needsReasons = dilemma.reasons.length > 0;
  const canConfirm = Boolean(option) && (!needsReasons || reasons.length > 0);

  return {
    dilemma,
    selected,
    option,
    reasons,
    needsReasons,
    canConfirm,
    panel,
    pending,
    error,
    nukyo: error ? NUKYO_ERROR : pending ? "thinking" : nukyoForNode("decision", { selected: Boolean(selected) }),
    select(letter) {
      setSelected(letter);
      setError(undefined);
    },
    toggleReason(key, chosen) {
      setReasons((current) => (chosen ? [...current.filter((item) => item !== key), key] : current.filter((item) => item !== key)));
      setError(undefined);
    },
    open(next) {
      if (next === "confirm" && !canConfirm) return;
      setPanel(next);
    },
    close: () => setPanel(null),
    confirm() {
      if (!live) {
        setPanel(null);
        router.push(ROUTES.outcome);
        return;
      }
      if (!option?.key || pending) return;
      const optionKey = option.key;
      setError(undefined);
      startTransition(async () => {
        // On success the action redirects to the next node or to the outcome.
        const result = await confirmDecision({ ...live, optionKey, reasonKeys: needsReasons ? reasons : [] });
        if (result?.formError) setError(result.formError);
      });
    },
  };
}
