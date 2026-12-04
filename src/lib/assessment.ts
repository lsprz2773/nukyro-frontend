import type { AssessmentKind, AssessmentResponse } from "./server/contracts";

/**
 * Questions of an evaluation (pretest, posttest, transfer, causal) as the views show them. They
 * come from `GET /sessions/{id}/assessments/{kind}`: the backend never sends the right answers,
 * and the client never scores.
 */

export const ASSESSMENT_KINDS = ["pretest", "posttest", "transfer", "causal"] as const satisfies readonly AssessmentKind[];

export function isAssessmentKind(value: unknown): value is AssessmentKind {
  return typeof value === "string" && (ASSESSMENT_KINDS as readonly string[]).includes(value);
}

/** Letter of each option, in the order the backend sends them. */
export const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"] as const;
export type OptionLetter = (typeof OPTION_LETTERS)[number];

export function optionIndex(letter: OptionLetter): number {
  return OPTION_LETTERS.indexOf(letter);
}

export interface AssessmentOption {
  /** `option_key` the backend expects. */
  key: string;
  /** Full text shown in the question. */
  text: string;
  /** Short text shown in the review screen. */
  short: string;
}

export interface AssessmentQuestion {
  /** `question_key` the backend expects. */
  key: string;
  /** Question as asked. */
  title: string;
  /** Short title shown in the review screen. */
  short: string;
  options: readonly AssessmentOption[];
}

/** Letter chosen for each question (`undefined` while unanswered). */
export type Answers = ReadonlyArray<OptionLetter | undefined>;

export function answeredCount(answers: Answers): number {
  return answers.filter(Boolean).length;
}

/** An evaluation of the current session, ready for a view. */
export interface AssessmentData {
  sessionId: string;
  scenarioTitle?: string;
  scenarioKey?: string;
  kind: AssessmentKind;
  /** Already sent: it cannot change any more. */
  submitted: boolean;
  questions: AssessmentQuestion[];
  /** The answers saved so far, to resume where the participant left. */
  answers: Answers;
}

/** What a view needs from `AssessmentOut`. The prompts and labels are shown as they come. */
export function assessmentDataOf(sessionId: string, kind: AssessmentKind, response: AssessmentResponse): AssessmentData {
  const questions = response.questions.map((question) => ({
    key: question.key,
    title: question.prompt,
    short: question.prompt,
    options: question.options.map((option) => ({ key: option.key, text: option.label, short: option.label })),
  }));
  const answers = response.questions.map((question) => {
    const index = question.options.findIndex((option) => option.key === question.selected_option_key);
    return index >= 0 ? OPTION_LETTERS[index] : undefined;
  });
  return { sessionId, kind, submitted: response.submitted, questions, answers };
}

/** `option_key` of a letter of a question. */
export function optionKeyOf(question: AssessmentQuestion, letter: OptionLetter): string | undefined {
  return question.options[optionIndex(letter)]?.key;
}

/** First question without an answer, or the last one when all are answered. */
export function resumeIndex(answers: Answers): number {
  const index = answers.findIndex((answer) => !answer);
  return index >= 0 ? index : Math.max(0, answers.length - 1);
}
