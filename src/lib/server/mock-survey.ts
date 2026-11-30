import type { SurveyResponse } from "./contracts";

/**
 * Usefulness survey of the simulated backend, with the same note, scales and rules as
 * `src/nukyro/modules/survey/service.py` of nukyro-backend. Kept apart from ./mock-sessions.ts
 * (it has no Node import) so the development preview of the summary can show the same questions.
 */

export const MOCK_SURVEY_NOTE =
  "Esta encuesta es voluntaria y puedes omitirla sin consecuencias. Sirve para mejorar el " +
  "simulador, no califica tu desempeño y se guarda sin tu identificador de participante ni de " +
  "sesión. Lee el aviso de privacidad para conocer cómo se usan los datos.";

export const MOCK_SURVEY_NOTICE_URL = "/api/v1/entry";

/** Key, prompt and whether it is required, in the backend's order (all of them from 1 to 5). */
const SCALES: readonly [key: string, prompt: string, required: boolean][] = [
  ["usefulness", "¿Qué tan útil te pareció la simulación?", true],
  ["clarity", "¿Qué tan claras te parecieron las situaciones y las alternativas?", false],
  ["decision_impact", "¿Qué tanto cambió esta experiencia la forma en que decidirías?", false],
  ["causal_understanding", "¿Qué tanto entendiste cómo tus decisiones llevaron a lo ocurrido?", false],
  ["summary_usefulness", "¿Qué tan útil te pareció el resumen final?", false],
  ["would_repeat", "¿Qué tanto repetirías una simulación como esta?", false],
];

export const MOCK_SURVEY_QUESTIONS = SCALES.map(([key, prompt, required]) => ({
  key,
  prompt,
  required,
  min: 1,
  max: 5,
}));

/** `GET /sessions/{id}/survey` of a session the survey is offered to. */
export const MOCK_SURVEY: SurveyResponse = {
  available: true,
  note: MOCK_SURVEY_NOTE,
  notice_url: MOCK_SURVEY_NOTICE_URL,
  can_skip: true,
  questions: MOCK_SURVEY_QUESTIONS,
};

const isScale = (value: unknown): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;

/**
 * Is it a valid `SurveyIn`? Only the six scales (no other field), `usefulness` required and every
 * value an integer from 1 to 5 (`StrictInt`: no booleans, decimals or strings); the optional ones
 * may also be missing or `null`.
 */
export function isMockSurveyAnswer(body: unknown): boolean {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return false;
  const answer = body as Record<string, unknown>;
  const keys = new Set(SCALES.map(([key]) => key));
  if (!Object.keys(answer).every((key) => keys.has(key))) return false;
  return SCALES.every(([key, , required]) =>
    required ? isScale(answer[key]) : answer[key] === undefined || answer[key] === null || isScale(answer[key]),
  );
}
