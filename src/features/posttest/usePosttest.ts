"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ROUTES } from "@/lib/routes";

import { QUESTIONS, type Answers, type OptionLetter } from "./content";

export interface Posttest {
  /** Question on screen (0-based). */
  index: number;
  answers: Answers;
  current: OptionLetter | undefined;
  isLast: boolean;
  select: (letter: OptionLetter) => void;
  /** Questions that can be opened from "Tu avance": the answered ones and the next one. */
  canOpen: (index: number) => boolean;
  open: (index: number) => void;
  next: () => void;
  previous: () => void;
}

/** Flow of the final evaluation, shared by the desktop and mobile layouts. */
export function usePosttest(): Posttest {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>(() => QUESTIONS.map(() => undefined));

  const isLast = index === QUESTIONS.length - 1;
  const canOpen = (target: number) => answers.slice(0, target).every(Boolean);

  return {
    index,
    answers,
    current: answers[index],
    isLast,
    select(letter) {
      setAnswers((all) => all.map((answer, i) => (i === index ? letter : answer)));
    },
    canOpen,
    open(target) {
      if (canOpen(target)) setIndex(target);
    },
    next() {
      if (!answers[index]) return;
      if (!isLast) {
        setIndex(index + 1);
        return;
      }
      // TODO(backend): save the answers of the final evaluation.
      router.push(ROUTES.transfer);
    },
    previous: () => setIndex((i) => Math.max(0, i - 1)),
  };
}
