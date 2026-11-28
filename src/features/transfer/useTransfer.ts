"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ROUTES } from "@/lib/routes";

import {
  SAMPLE_ANSWER,
  SITUATIONS,
  isAnswered,
  type SituationStatus,
  type TransferState,
} from "./content";

export type TransferDialog = "pending" | "confirm";

export interface Transfer {
  /** Situation on screen (0-based). */
  index: number;
  answers: readonly string[];
  isLast: boolean;
  dialog: TransferDialog | null;
  /** Indexes of the situations without an answer. */
  pending: number[];
  statusOf: (index: number) => SituationStatus;
  setAnswer: (value: string) => void;
  open: (index: number) => void;
  next: () => void;
  previous: () => void;
  /** "Finalizar evaluación": asks to review the pending situations or to confirm the send. */
  finish: () => void;
  closeDialog: () => void;
  /** "Revisar pendientes": goes to the first situation without an answer. */
  reviewPending: () => void;
  /** "Confirmar envío". */
  confirm: () => void;
}

function initialOf(state: TransferState): { answers: string[]; dialog: TransferDialog | null } {
  const last = SITUATIONS.length - 1;
  switch (state) {
    // Figma 280:632: situations 1, 2 and 4 answered, 3 and 5 pending.
    case "pending":
      return {
        answers: SITUATIONS.map((_, i) => (i === 2 || i === last ? "" : SAMPLE_ANSWER)),
        dialog: "pending",
      };
    // Figma 280:779: the five situations answered.
    case "confirm":
      return { answers: SITUATIONS.map(() => SAMPLE_ANSWER), dialog: "confirm" };
    default:
      return { answers: SITUATIONS.map(() => ""), dialog: null };
  }
}

/** Flow of the transfer evaluation, shared by the desktop and mobile layouts. */
export function useTransfer(initial: TransferState = "situation"): Transfer {
  const router = useRouter();
  const start = initialOf(initial);
  const [index, setIndex] = useState(initial === "situation" ? 0 : SITUATIONS.length - 1);
  const [answers, setAnswers] = useState<readonly string[]>(start.answers);
  const [dialog, setDialog] = useState<TransferDialog | null>(start.dialog);

  const pending = answers.flatMap((answer, i) => (isAnswered(answer) ? [] : [i]));

  return {
    index,
    answers,
    isLast: index === SITUATIONS.length - 1,
    dialog,
    pending,
    statusOf(i) {
      if (i === index) return "current";
      return isAnswered(answers[i]) ? "answered" : "pending";
    },
    setAnswer(value) {
      setAnswers((all) => all.map((answer, i) => (i === index ? value : answer)));
    },
    open: setIndex,
    next: () => setIndex((i) => Math.min(SITUATIONS.length - 1, i + 1)),
    previous: () => setIndex((i) => Math.max(0, i - 1)),
    finish: () => setDialog(pending.length > 0 ? "pending" : "confirm"),
    closeDialog: () => setDialog(null),
    reviewPending() {
      if (pending.length > 0) setIndex(pending[0]);
      setDialog(null);
    },
    confirm() {
      // TODO(backend): send the answers; they cannot be changed afterwards.
      setDialog(null);
      router.push(ROUTES.summary);
    },
  };
}
