/**
 * Contract between the BFF (this Next app) and the real backend (nukyro-backend 1.0.0). The types
 * come from `docs/backend/openapi.json` (generated into ./api-schema.ts with `npm run api:types`),
 * so a change of the backend shows up here as a type error. The rules are in
 * docs/backend/bff-contract.md.
 *
 * The identity token and the participant secret only travel between Next and the backend: the
 * browser never sees them.
 */
import type { components } from "./api-schema";

type Schemas = components["schemas"];

/** Base of every path of the API, relative to `BACKEND_URL`. */
export const API_PREFIX = "/api/v1";

/** Cookie the backend uses for the participant without an account. */
export const BACKEND_PARTICIPANT_COOKIE = "__Host-nukyro_participant";

export type AssessmentKind = "pretest" | "posttest" | "transfer" | "causal";

/** Paths of the backend, relative to `BACKEND_URL`. */
export const ENDPOINTS = {
  health: `${API_PREFIX}/health`,
  entry: `${API_PREFIX}/entry`,
  participants: `${API_PREFIX}/participants`,
  myData: `${API_PREFIX}/participants/me/data`,
  statisticsOpposition: `${API_PREFIX}/participants/me/statistics-opposition`,
  account: `${API_PREFIX}/account`,
  accountLogin: `${API_PREFIX}/account/login`,
  sessions: `${API_PREFIX}/sessions`,
  session: (id: string) => `${API_PREFIX}/sessions/${encodeURIComponent(id)}`,
  advance: (id: string) => `${API_PREFIX}/sessions/${encodeURIComponent(id)}/advance`,
  decisions: (id: string) => `${API_PREFIX}/sessions/${encodeURIComponent(id)}/decisions`,
  summary: (id: string) => `${API_PREFIX}/sessions/${encodeURIComponent(id)}/summary`,
  survey: (id: string) => `${API_PREFIX}/sessions/${encodeURIComponent(id)}/survey`,
  assessment: (id: string, kind: AssessmentKind) =>
    `${API_PREFIX}/sessions/${encodeURIComponent(id)}/assessments/${kind}`,
  answer: (id: string, kind: AssessmentKind, questionKey: string) =>
    `${API_PREFIX}/sessions/${encodeURIComponent(id)}/assessments/${kind}/answers/${encodeURIComponent(questionKey)}`,
  submit: (id: string, kind: AssessmentKind) =>
    `${API_PREFIX}/sessions/${encodeURIComponent(id)}/assessments/${kind}/submit`,
} as const;

// --- Entry and identity ---

/** One legal document of `GET /entry` (`type` is `privacy_notice` or `terms`). */
export interface EntryDocument {
  type: "privacy_notice" | "terms" | (string & {});
  version: string;
  title: string;
  text: string;
}

/** Controller data of the privacy notice of `GET /entry`. */
export interface EntryPrivacyNotice {
  marker?: string;
  version: string;
  controller: string;
  categories: string[];
  purposes: string[];
  retention: string;
  contact: string;
}

/** A published scenario of `GET /entry`. */
export interface EntryScenario {
  key: string;
  title: string;
  introduction?: string;
  [field: string]: unknown;
}

/** `GET /entry` (the OpenAPI file leaves it untyped). */
export interface EntryResponse {
  demo?: boolean;
  privacy_notice: EntryPrivacyNotice;
  documents: EntryDocument[];
  scenarios: EntryScenario[];
}

/** `POST /participants`: the three acceptances (RF-073). */
export type AcceptanceRequest = Schemas["AcceptanceIn"];
export type ParticipantResponse = Schemas["ParticipantOut"];

/** `POST /account/login`. */
export type LoginRequest = Schemas["LoginIn"];
export type LoginResponse = Schemas["LoginOut"];
/** `GET /account`. */
export type AccountResponse = Schemas["AccountOut"];

// --- Sessions ---

export type SessionRequest = Schemas["SessionIn"];
export type SessionResponse = Schemas["SessionOut"];
export type SessionsResponse = Schemas["SessionsOut"];
export type SessionDetailResponse = Schemas["SessionDetailOut"];
export type NodeResponse = Schemas["NodeOut"];
export type AdvanceRequest = Schemas["AdvanceIn"];
export type DecisionRequest = Schemas["DecisionIn"];
export type DecisionResponse = Schemas["nukyro__modules__simulation__schemas__DecisionOut"];

/** `state` of a session, computed by the backend from its milestones. */
export type SessionState = "started" | "in_scenario" | "outcome_reached" | "completed";

/** `current_node.type` of a session. */
export type NodeType = "intro" | "info" | "decision" | "event" | "outcome";

// --- Assessments, summary and survey ---

export type AssessmentResponse = Schemas["AssessmentOut"];
export type AnswerRequest = Schemas["AnswerIn"];
export type SubmittedResponse = Schemas["SubmittedOut"];
export type SummaryResponse = Schemas["SummaryOut"];
export type SurveyResponse = Schemas["SurveyOut"];
export type SurveyRequest = Schemas["SurveyIn"];

// --- Errors ---

/** Error codes of the backend the BFF reacts to. Any other code is shown as a generic error. */
export type BackendErrorCode =
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "account_blocked"
  | "email_not_verified"
  | "documents_required"
  | "validation_error"
  | "http_error"
  | "internal_error";

/** Body of every error answer (4xx and 5xx). Decide with `code`, never with `message`. */
export interface ErrorResponse {
  error: { code: BackendErrorCode | (string & {}); message: string };
}
