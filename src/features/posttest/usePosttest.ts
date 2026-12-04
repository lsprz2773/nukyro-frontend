"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { SAVE_FAILED, SEND_FAILED, useAssessmentAnswers } from "@/features/assessments/useAssessmentAnswers";
import { resumeIndex, type AssessmentData, type AssessmentQuestion, type Answers, type OptionLetter } from "@/lib/assessment";
import type { NukyoState } from "@/lib/nukyo";
import { NUKYO_BUSY, NUKYO_ERROR, NUKYO_IDLE } from "@/lib/nukyo-state";

import { FINAL_EVALUATIONS, SAMPLE_QUESTIONS, type FinalEvaluationCopy, type FinalEvaluationKind } from "./content";

export interface Posttest {
  kind: FinalEvaluationKind;
  copy: FinalEvaluationCopy;
  questions: readonly AssessmentQuestion[];
  /** Question on screen (0-based). */
  index: number;
  answers: Answers;
  current: OptionLetter | undefined;
  isLast: boolean;
  /** The evaluation is being sent. */
  sending: boolean;
  /** Save or send error to announce. */
  error?: string;
  nukyo: NukyoState;
  select: (letter: OptionLetter) => void;
  /** Questions that can be opened from "Tu avance": the answered ones and the next one. */
  canOpen: (index: number) => boolean;
  open: (index: number) => void;
  /** "Siguiente pregunta", or on the last one "Finalizar…": sends it and goes on. */
  next: () => void;
  previous: () => void;
}

/**
 * Flow of a final evaluation with the postest design (the postest and the causal understanding),
 * shared by the desktop and mobile layouts. With `data` each answer is saved when chosen and the
 * last button sends the evaluation; the preview only moves on.
 */
export function usePosttest({ kind = "posttest", data }: { kind?: FinalEvaluationKind; data?: AssessmentData } = {}): Posttest {
  const router = useRouter();
  const base = FINAL_EVALUATIONS[kind];
  const copy = data?.scenarioTitle
    ? {
        ...base,
        questionEyebrow: (number: string) => `${base.eyebrow} · PREGUNTA ${number}`,
        eyebrow: data.scenarioTitle,
        mobile: { ...base.mobile, subtitle: data.scenarioTitle },
      }
    : base;
  const questions = data?.questions ?? SAMPLE_QUESTIONS;
  const initial = data?.answers ?? questions.map(() => undefined);
  const evaluation = useAssessmentAnswers(questions, initial, data);
  const [index, setIndex] = useState(() => (data ? resumeIndex(data.answers) : 0));
  const [sendFailed, setSendFailed] = useState(false);
  const [sending, startSending] = useTransition();

  const { answers } = evaluation;
  const isLast = index === questions.length - 1;
  const canOpen = (target: number) => answers.slice(0, target).every(Boolean);
  const error = sendFailed ? SEND_FAILED : evaluation.saveFailed ? SAVE_FAILED : undefined;

  return {
    kind,
    copy,
    questions,
    index,
    answers,
    current: answers[index],
    isLast,
    sending,
    error,
    nukyo: sending ? NUKYO_BUSY : error ? NUKYO_ERROR : NUKYO_IDLE,
    select(letter) {
      setSendFailed(false);
      evaluation.choose(index, letter);
    },
    canOpen,
    open(target) {
      if (canOpen(target)) setIndex(target);
    },
    next() {
      if (!answers[index] || sending) return;
      if (!isLast) {
        setIndex(index + 1);
        return;
      }
      setSendFailed(false);
      startSending(async () => {
        const result = await evaluation.submit();
        if (result.ok) router.push(copy.next);
        else setSendFailed(true);
      });
    },
    previous: () => setIndex((i) => Math.max(0, i - 1)),
  };
}
