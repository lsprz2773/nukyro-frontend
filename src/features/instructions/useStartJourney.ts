"use client";

import { useState, useTransition } from "react";

import { startJourney, type Acceptance } from "./actions";

export interface StartJourney {
  /** The three boxes are shown (and must be marked). */
  needsAcceptance: boolean;
  acceptance: Acceptance;
  setAccepted: (box: keyof Acceptance, value: boolean) => void;
  /** Error under the boxes or the button. */
  error?: string;
  /** The Server Action is running. */
  pending: boolean;
  scenarioKey: string;
  selectScenario: (key: string) => void;
  submit: () => void;
}

const NONE: Acceptance = { age: false, privacy: false, terms: false };

/**
 * State of "Continuar al pretest", shared by the desktop and mobile layouts. The boxes are checked
 * here first and again in the Server Action, which also starts the session.
 */
export function useStartJourney({
  needsAcceptance: initial,
  forceNew = false,
  requiresScenario = false,
}: {
  needsAcceptance: boolean;
  forceNew?: boolean;
  requiresScenario?: boolean;
}): StartJourney {
  const [needsAcceptance, setNeedsAcceptance] = useState(initial);
  const [acceptance, setAcceptance] = useState<Acceptance>(NONE);
  const [scenarioKey, setScenarioKey] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  return {
    needsAcceptance,
    acceptance,
    error,
    pending,
    scenarioKey,
    selectScenario(key) {
      setScenarioKey(key);
      setError(undefined);
    },
    setAccepted(box, value) {
      setAcceptance((current) => ({ ...current, [box]: value }));
      setError(undefined);
    },
    submit() {
      if (pending) return;
      if (requiresScenario && !scenarioKey) {
        setError("Elige un caso para continuar.");
        return;
      }
      if (needsAcceptance && !(acceptance.age && acceptance.privacy && acceptance.terms)) {
        setError("Marca las tres casillas para continuar.");
        return;
      }
      setError(undefined);
      startTransition(async () => {
        // On success the action redirects to the pretest and nothing comes back.
        const result = await startJourney({
          acceptance: needsAcceptance ? acceptance : undefined,
          forceNew,
          ...(scenarioKey ? { scenarioKey } : {}),
        });
        if (!result) return;
        if (result.needsAcceptance) setNeedsAcceptance(true);
        setError(result.formError);
      });
    },
  };
}
