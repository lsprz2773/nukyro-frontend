import type { SurveyRequest } from "@/lib/server/contracts";

/**
 * Usefulness survey of the summary, shared by its window (client) and its Server Action, which
 * checks the answers again before sending them. The questions come from `GET /survey`.
 */

export interface SurveyQuestion {
  key: string;
  prompt: string;
  required: boolean;
  min: number;
  max: number;
}

/** The survey the summary offers (`available: true` and not skipped in this browser). */
export interface SurveyData {
  /** `null` in the development preview: nothing is sent. */
  sessionId: string | null;
  /** Note of the backend: voluntary, does not grade, stored without identifiers. */
  note: string;
  canSkip: boolean;
  questions: readonly SurveyQuestion[];
}

/** Answers by question key; an unanswered optional question is missing. */
export type SurveyAnswers = Partial<Record<string, number>>;

export const SURVEY_MIN = 1;
export const SURVEY_MAX = 5;

/** The six scales of `SurveyIn`; `usefulness` is the required one. */
export const SURVEY_KEYS = [
  "usefulness",
  "clarity",
  "decision_impact",
  "causal_understanding",
  "summary_usefulness",
  "would_repeat",
] as const satisfies readonly (keyof SurveyRequest)[];

const REQUIRED_KEY = "usefulness";

const isScale = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= SURVEY_MIN && value <= SURVEY_MAX;

/**
 * The body of `POST /survey`, or `null` when the answers are not valid: `usefulness` is required,
 * every answer is an integer from 1 to 5 and no other key is allowed. Unanswered optional
 * questions are left out.
 */
export function surveyRequestOf(answers: unknown): SurveyRequest | null {
  if (typeof answers !== "object" || answers === null || Array.isArray(answers)) return null;
  const entries = Object.entries(answers as Record<string, unknown>).filter(([, value]) => value != null);
  const known: readonly string[] = SURVEY_KEYS;
  if (!entries.every(([key, value]) => known.includes(key) && isScale(value))) return null;
  const body = Object.fromEntries(entries) as Partial<SurveyRequest>;
  if (!isScale(body[REQUIRED_KEY])) return null;
  return body as SurveyRequest;
}

/** Can "Enviar" be pressed? Every required question of the survey is answered. */
export function canSendSurvey(questions: readonly SurveyQuestion[], answers: SurveyAnswers): boolean {
  return questions.every((question) => !question.required || isScale(answers[question.key]));
}
