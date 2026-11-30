"use client";

import { useRef, useState } from "react";

import { optionKeyOf, type AssessmentData, type AssessmentQuestion, type Answers, type OptionLetter } from "@/lib/assessment";

import { saveAnswer, submitAssessment, type AssessmentActionResult } from "./actions";

export interface AssessmentAnswers {
  answers: Answers;
  /** Chooses an answer and, with the backend, saves it at once (undone if it fails). */
  choose: (index: number, letter: OptionLetter) => void;
  /** The last chosen answer could not be saved. */
  saveFailed: boolean;
  /** Sends the evaluation once the saves in flight are done. Without the backend it just succeeds. */
  submit: () => Promise<AssessmentActionResult>;
}

/**
 * Answers of an evaluation, shared by the final evaluations: each one is saved when it is chosen
 * (`PUT .../answers/{question_key}`) and the evaluation is sent once (`POST .../submit`). Without
 * `data` (development preview) nothing is sent.
 */
export function useAssessmentAnswers(
  questions: readonly AssessmentQuestion[],
  initial: Answers,
  data?: AssessmentData,
): AssessmentAnswers {
  const [answers, setAnswers] = useState<Answers>(initial);
  const [saveFailed, setSaveFailed] = useState(false);
  const saving = useRef(new Set<Promise<unknown>>());

  const answerAt = (target: number, letter: OptionLetter | undefined) =>
    setAnswers((all) => all.map((answer, i) => (i === target ? letter : answer)));

  return {
    answers,
    saveFailed,
    choose(index, letter) {
      const previous = answers[index];
      answerAt(index, letter);
      setSaveFailed(false);
      if (!data) return;
      const question = questions[index];
      const optionKey = question && optionKeyOf(question, letter);
      if (!optionKey) return;
      const undo = () => {
        answerAt(index, previous);
        setSaveFailed(true);
      };
      const save = saveAnswer({ sessionId: data.sessionId, kind: data.kind, questionKey: question.key, optionKey })
        .then((result) => {
          if (!result.ok) undo();
        })
        .catch(undo);
      saving.current.add(save);
      void save.finally(() => saving.current.delete(save));
    },
    async submit() {
      if (!data) return { ok: true };
      await Promise.all(saving.current);
      try {
        return await submitAssessment({ sessionId: data.sessionId, kind: data.kind });
      } catch {
        return { ok: false, error: "unavailable" };
      }
    },
  };
}

export const SAVE_FAILED = "No pudimos guardar tu respuesta. Elígela de nuevo.";
export const SEND_FAILED = "No pudimos enviar tu evaluación. Inténtalo de nuevo.";
