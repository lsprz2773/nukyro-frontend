"use client";

import { useEffect, useRef, useState } from "react";

import { saveAnswer, submitAssessment } from "@/features/assessments/actions";
import {
  optionKeyOf,
  resumeIndex,
  type AssessmentData,
  type AssessmentQuestion,
} from "@/lib/assessment";
import type { NukyoState } from "@/lib/nukyo";
import { NUKYO_BUSY, NUKYO_DONE, NUKYO_ERROR, NUKYO_IDLE } from "@/lib/nukyo-state";

import {
  SAMPLE_ANSWERS,
  SAMPLE_QUESTIONS,
  SIMULATED_SEND_MS,
  type Answers,
  type OptionLetter,
  type PretestScreen,
  type PretestState,
} from "./content";

export interface Pretest {
  scenarioTitle?: string;
  questions: readonly AssessmentQuestion[];
  /** Sample questions of the development preview, not the backend's. */
  illustrative: boolean;
  screen: PretestScreen;
  /** Question on screen (0-based). */
  index: number;
  answers: Answers;
  current: OptionLetter | undefined;
  isLast: boolean;
  /** The last chosen answer could not be saved (it was undone). */
  saveFailed: boolean;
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

interface Start {
  screen: PretestScreen;
  index: number;
  answers: Answers;
}

/** First screen of the preview (one per Figma frame). */
function previewStart(state: PretestState): Start {
  const last = SAMPLE_QUESTIONS.length - 1;
  switch (state) {
    case "question":
      return { screen: "question", index: 0, answers: SAMPLE_QUESTIONS.map(() => undefined) };
    case "last-question":
      return { screen: "question", index: last, answers: SAMPLE_ANSWERS };
    default:
      return { screen: state, index: last, answers: SAMPLE_ANSWERS };
  }
}

/** First screen with the backend: where the participant left, or the confirmation once sent. */
function liveStart(data: AssessmentData): Start {
  if (data.submitted) return { screen: "sent", index: data.questions.length - 1, answers: data.answers };
  return { screen: "question", index: resumeIndex(data.answers), answers: data.answers };
}

function nukyoOf(screen: PretestScreen): NukyoState {
  if (screen === "sending") return NUKYO_BUSY;
  if (screen === "sent") return NUKYO_DONE;
  if (screen === "error") return NUKYO_ERROR;
  return NUKYO_IDLE;
}

/**
 * Flow of the initial evaluation, shared by the desktop and mobile layouts. With `data` (the
 * backend's pretest of the current session) each answer is saved as soon as it is chosen and
 * "Enviar evaluación" sends it; without it, the preview simulates the send.
 */
export function usePretest({ initialState = "question", data }: { initialState?: PretestState; data?: AssessmentData } = {}): Pretest {
  const questions = data?.questions ?? SAMPLE_QUESTIONS;
  const start = data ? liveStart(data) : previewStart(initialState);
  const [screen, setScreen] = useState<PretestScreen>(start.screen);
  const [index, setIndex] = useState(start.index);
  const [answers, setAnswers] = useState<Answers>(start.answers);
  const [saveFailed, setSaveFailed] = useState(false);
  // Saves still running, so the send waits for them.
  const saving = useRef(new Set<Promise<unknown>>());
  // Preview only: each "Enviar evaluación" / "Reintentar envío" starts one simulated send. The
  // timer lives in an effect so it survives React re-running effects.
  const [simulatedSends, setSimulatedSends] = useState(0);

  useEffect(() => {
    if (simulatedSends === 0) return;
    const timer = setTimeout(() => setScreen("sent"), SIMULATED_SEND_MS);
    return () => clearTimeout(timer);
  }, [simulatedSends]);

  const isLast = index === questions.length - 1;

  function answerAt(target: number, letter: OptionLetter | undefined) {
    setAnswers((all) => all.map((answer, i) => (i === target ? letter : answer)));
  }

  return {
    scenarioTitle: data?.scenarioTitle,
    questions,
    illustrative: !data,
    screen,
    index,
    answers,
    current: answers[index],
    isLast,
    saveFailed,
    nukyo: nukyoOf(screen),
    step: screen === "question" ? index : questions.length + ["review", "sending", "error", "sent"].indexOf(screen),
    select(letter) {
      const target = index;
      const previous = answers[target];
      answerAt(target, letter);
      setSaveFailed(false);
      if (!data) return;
      const question = questions[target];
      const optionKey = optionKeyOf(question, letter);
      if (!optionKey) return;
      const save = saveAnswer({ sessionId: data.sessionId, kind: data.kind, questionKey: question.key, optionKey })
        .then((result) => {
          if (result.ok) return;
          answerAt(target, previous);
          setSaveFailed(true);
        })
        .catch(() => {
          answerAt(target, previous);
          setSaveFailed(true);
        });
      saving.current.add(save);
      void save.finally(() => saving.current.delete(save));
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
      setIndex(questions.length - 1);
      setScreen("question");
    },
    backToReview: () => setScreen("review"),
    submit() {
      setScreen("sending");
      if (!data) {
        setSimulatedSends((count) => count + 1);
        return;
      }
      void Promise.all(saving.current)
        .then(() => submitAssessment({ sessionId: data.sessionId, kind: data.kind }))
        .then((result) => setScreen(result.ok ? "sent" : "error"))
        .catch(() => setScreen("error"));
    },
  };
}
