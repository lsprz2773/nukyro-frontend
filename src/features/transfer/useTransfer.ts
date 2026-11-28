"use client";

import { useState } from "react";

import { SITUATIONS, isAnswered, type SituationStatus } from "./content";

export interface Transfer {
  /** Situation on screen (0-based). */
  index: number;
  answers: readonly string[];
  isLast: boolean;
  statusOf: (index: number) => SituationStatus;
  setAnswer: (value: string) => void;
  open: (index: number) => void;
  next: () => void;
  previous: () => void;
}

/** Flow of the transfer evaluation, shared by the desktop and mobile layouts. */
export function useTransfer(): Transfer {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<readonly string[]>(() => SITUATIONS.map(() => ""));

  return {
    index,
    answers,
    isLast: index === SITUATIONS.length - 1,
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
  };
}
