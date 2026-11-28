"use client";

import { useEffect, useState } from "react";

import type { NukyoState } from "@/lib/nukyo";

import {
  QUESTIONS,
  SAMPLE_ANSWERS,
  SIMULATED_SEND_MS,
  type Answers,
  type OptionLetter,
  type PretestScreen,
  type PretestState,
} from "./content";

export interface Pretest {
  screen: PretestScreen;
  /** Question on screen (0-based). */
  index: number;
  answers: Answers;
  current: OptionLetter | undefined;
  isLast: boolean;
  /** Position of the screen in the flow (questions first), for the step transition. */
  step: number;
  /** Nukyo follows the send: thinking while it goes, a wink when it is saved, alarm on error. */
  nukyo: NukyoState;
  select: (letter: OptionLetter) => void;
  next: () => void;
  previous: () => void;
  edit: (index: number) => void;
  backToQuestions: () => void;
  backToReview: () => void;
  /** "Enviar evaluación" and "Reintentar envío". */
  submit: () => void;
}

function initialOf(state: PretestState): { screen: PretestScreen; index: number; answers: Answers } {
  const empty: Answers = QUESTIONS.map(() => undefined);
  switch (state) {
    case "question":
      return { screen: "question", index: 0, answers: empty };
    case "last-question":
      return { screen: "question", index: QUESTIONS.length - 1, answers: SAMPLE_ANSWERS };
    default:
      return { screen: state, index: QUESTIONS.length - 1, answers: SAMPLE_ANSWERS };
  }
}

/** Flow of the initial evaluation, shared by the desktop and mobile layouts. */
export function usePretest(initial: PretestState = "question"): Pretest {
  const start = initialOf(initial);
  const [screen, setScreen] = useState<PretestScreen>(start.screen);
  const [index, setIndex] = useState(start.index);
  const [answers, setAnswers] = useState<Answers>(start.answers);
  // Each "Enviar evaluación" / "Reintentar envío" starts one simulated send. The timer lives in an
  // effect so it survives React re-running effects (a ref timer was cleared and the send hung).
  const [sends, setSends] = useState(0);

  useEffect(() => {
    if (sends === 0) return;
    // TODO(backend): send the answers; a failed request shows the "error" screen.
    const timer = setTimeout(() => setScreen("sent"), SIMULATED_SEND_MS);
    return () => clearTimeout(timer);
  }, [sends]);

  const isLast = index === QUESTIONS.length - 1;

  return {
    screen,
    index,
    answers,
    current: answers[index],
    isLast,
    nukyo: screen === "sending" ? "thinking" : screen === "sent" ? "wink" : screen === "error" ? "exclaim" : "idle",
    step: screen === "question" ? index : QUESTIONS.length + ["review", "sending", "error", "sent"].indexOf(screen),
    select(letter) {
      setAnswers((all) => all.map((answer, i) => (i === index ? letter : answer)));
    },
    next() {
      if (!answers[index]) return;
      if (isLast) setScreen("review");
      else setIndex(index + 1);
    },
    previous: () => setIndex((i) => Math.max(0, i - 1)),
    edit(target) {
      setIndex(target);
      setScreen("question");
    },
    backToQuestions() {
      setIndex(QUESTIONS.length - 1);
      setScreen("question");
    },
    backToReview: () => setScreen("review"),
    submit() {
      setScreen("sending");
      setSends((count) => count + 1);
    },
  };
}
