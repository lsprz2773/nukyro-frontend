"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { SAVE_FAILED, SEND_FAILED, useAssessmentAnswers } from "@/features/assessments/useAssessmentAnswers";
import { resumeIndex, type AssessmentData, type AssessmentQuestion, type Answers, type OptionLetter } from "@/lib/assessment";
import { ROUTES } from "@/lib/routes";

import { SAMPLE_ANSWER, SAMPLE_QUESTIONS, isAnswered, type SituationStatus, type TransferState } from "./content";

export type TransferDialog = "pending" | "confirm";

export interface Transfer {
  scenarioTitle?: string;
  situations: readonly AssessmentQuestion[];
  /** Situation on screen (0-based). */
  index: number;
  answers: Answers;
  current: OptionLetter | undefined;
  isLast: boolean;
  dialog: TransferDialog | null;
  /** Indexes of the situations without an answer. */
  pending: number[];
  /** The evaluation is being sent. */
  sending: boolean;
  /** Save or send error to announce. */
  error?: string;
  statusOf: (index: number) => SituationStatus;
  select: (letter: OptionLetter) => void;
  open: (index: number) => void;
  next: () => void;
  previous: () => void;
  /** "Finalizar evaluación": asks to review the pending situations or to confirm the send. */
  finish: () => void;
  closeDialog: () => void;
  /** "Revisar pendientes": goes to the first situation without an answer. */
  reviewPending: () => void;
  /** "Confirmar envío": sends the evaluation; it cannot be changed afterwards. */
  confirm: () => void;
}

function previewStart(state: TransferState): { answers: Answers; dialog: TransferDialog | null } {
  const last = SAMPLE_QUESTIONS.length - 1;
  switch (state) {
    // Figma 280:632: situations 1, 2 and 4 answered, 3 and 5 pending.
    case "pending":
      return {
        answers: SAMPLE_QUESTIONS.map((_, i) => (i === 2 || i === last ? undefined : SAMPLE_ANSWER)),
        dialog: "pending",
      };
    // Figma 280:779: the five situations answered.
    case "confirm":
      return { answers: SAMPLE_QUESTIONS.map(() => SAMPLE_ANSWER), dialog: "confirm" };
    default:
      return { answers: SAMPLE_QUESTIONS.map(() => undefined), dialog: null };
  }
}

/**
 * Flow of the transfer evaluation, shared by the desktop and mobile layouts. With `data` (the
 * backend's transfer evaluation of the current session) each answer is saved when chosen and
 * "Confirmar envío" sends it, then the causal understanding follows; the preview only moves on.
 */
export function useTransfer({ initialState = "situation", data }: { initialState?: TransferState; data?: AssessmentData } = {}): Transfer {
  const router = useRouter();
  const situations = data?.questions ?? SAMPLE_QUESTIONS;
  const start = data ? { answers: data.answers, dialog: null } : previewStart(initialState);
  const evaluation = useAssessmentAnswers(situations, start.answers, data);
  const [index, setIndex] = useState(() =>
    data ? resumeIndex(data.answers) : initialState === "situation" ? 0 : situations.length - 1,
  );
  const [dialog, setDialog] = useState<TransferDialog | null>(start.dialog);
  const [sendFailed, setSendFailed] = useState(false);
  const [sending, startSending] = useTransition();

  const { answers } = evaluation;
  const pending = answers.flatMap((answer, i) => (isAnswered(answer) ? [] : [i]));
  const error = sendFailed ? SEND_FAILED : evaluation.saveFailed ? SAVE_FAILED : undefined;

  return {
    scenarioTitle: data?.scenarioTitle,
    situations,
    index,
    answers,
    current: answers[index],
    isLast: index === situations.length - 1,
    dialog,
    pending,
    sending,
    error,
    statusOf(i) {
      if (i === index) return "current";
      return isAnswered(answers[i]) ? "answered" : "pending";
    },
    select(letter) {
      setSendFailed(false);
      evaluation.choose(index, letter);
    },
    open: setIndex,
    next: () => setIndex((i) => Math.min(situations.length - 1, i + 1)),
    previous: () => setIndex((i) => Math.max(0, i - 1)),
    finish: () => setDialog(pending.length > 0 ? "pending" : "confirm"),
    closeDialog: () => setDialog(null),
    reviewPending() {
      if (pending.length > 0) setIndex(pending[0]);
      setDialog(null);
    },
    confirm() {
      if (sending) return;
      setSendFailed(false);
      startSending(async () => {
        const result = await evaluation.submit();
        setDialog(null);
        if (result.ok) router.push(ROUTES.causal);
        else setSendFailed(true);
      });
    },
  };
}
