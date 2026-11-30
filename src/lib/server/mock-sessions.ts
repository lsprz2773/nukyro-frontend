import { randomUUID } from "node:crypto";

import type {
  AssessmentKind,
  AssessmentResponse,
  SessionDetailResponse,
  SessionResponse,
  SessionState,
} from "./contracts";
import { MOCK_INTRO_NODE, MOCK_NODES, MOCK_QUESTION_SETS, MOCK_SCENARIO } from "./mock-scenario";

/**
 * Sessions of the simulated backend: the simulator and the evaluations, with the same order rules
 * as nukyro-backend (the pretest before the case, the final evaluations after the outcome and in
 * order). Used by ./mock-backend.ts; it never scores, as the backend never sends scores before
 * the end.
 */

export const FINAL_KINDS: AssessmentKind[] = ["posttest", "transfer", "causal"];
const PHASES: SessionState[] = ["started", "in_scenario", "outcome_reached", "completed"];

export interface MockDecision {
  node_key: string;
  option_key: string;
  reason_keys: string[];
}

export interface MockSession {
  id: string;
  startedAt: string;
  isFirst: boolean;
  state: SessionState;
  nodeKey: string;
  /** Saved answers: question key → option key, by evaluation. */
  answers: Partial<Record<AssessmentKind, Record<string, string>>>;
  submitted: Partial<Record<AssessmentKind, boolean>>;
  decisions: MockDecision[];
  events: { title: string; body: string }[];
}

export function newMockSession(isFirst: boolean, overrides: Partial<MockSession> = {}): MockSession {
  return {
    id: randomUUID(),
    startedAt: new Date().toISOString(),
    isFirst,
    state: "started",
    nodeKey: MOCK_INTRO_NODE.key,
    answers: {},
    submitted: {},
    decisions: [],
    events: [],
    ...overrides,
  };
}

/** `SessionOut`, as the backend shows a session. */
export function sessionView(session: MockSession): SessionResponse {
  const node = MOCK_NODES[session.nodeKey] ?? MOCK_INTRO_NODE;
  const reached = PHASES.slice(0, PHASES.indexOf(session.state) + 1);
  return {
    id: session.id,
    scenario: { ...MOCK_SCENARIO },
    started_at: session.startedAt,
    is_first_session: session.isFirst,
    state: session.state,
    phases: reached.map((phase) => ({ phase, at: session.startedAt })),
    current_node: { key: node.key, type: node.type, title: node.title, body: node.body },
  };
}

/** `SessionDetailOut`: the session plus the options and reasons of a decision, and its events. */
export function sessionDetailView(session: MockSession): SessionDetailResponse {
  const node = MOCK_NODES[session.nodeKey] ?? MOCK_INTRO_NODE;
  const isDecision = node.type === "decision";
  return {
    ...sessionView(session),
    options: isDecision ? (node.options ?? []).map(({ key, label }) => ({ key, label })) : [],
    reasons: isDecision ? (node.reasons ?? []) : [],
    events: session.events,
  };
}

/** Answer of a session route: a status and its JSON body. */
export interface MockAnswer {
  status: number;
  body: unknown;
}

const error = (status: number, code: string): MockAnswer => ({
  status,
  body: { error: { code, message: "Solicitud no válida" } },
});

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// --- Evaluations ---

function isTurn(session: MockSession, kind: AssessmentKind): boolean {
  if (kind === "pretest") return true;
  if (session.state !== "outcome_reached" && session.state !== "completed") return false;
  for (const earlier of FINAL_KINDS) {
    if (earlier === kind) return true;
    if (!session.submitted[earlier]) return false;
  }
  return false;
}

function assessmentView(session: MockSession, kind: AssessmentKind): AssessmentResponse {
  const questions = MOCK_QUESTION_SETS[kind];
  const answers = session.answers[kind] ?? {};
  return {
    type: kind,
    submitted: session.submitted[kind] === true,
    answered: Object.keys(answers).length,
    total: questions.length,
    score: null,
    questions: questions.map((question) => ({
      key: question.key,
      prompt: question.prompt,
      options: question.options,
      selected_option_key: answers[question.key] ?? null,
    })),
  };
}

function getAssessment(session: MockSession, kind: AssessmentKind): MockAnswer {
  if (!session.submitted[kind] && !isTurn(session, kind)) return error(409, "http_error");
  return { status: 200, body: assessmentView(session, kind) };
}

function putAnswer(session: MockSession, kind: AssessmentKind, questionKey: string, body: unknown): MockAnswer {
  if (!isRecord(body) || typeof body.option_key !== "string" || Object.keys(body).length !== 1) {
    return error(422, "validation_error");
  }
  if (session.submitted[kind] || !isTurn(session, kind)) return error(409, "http_error");
  const question = MOCK_QUESTION_SETS[kind].find((item) => item.key === questionKey);
  if (!question || !question.options.some((option) => option.key === body.option_key)) {
    return error(422, "http_error");
  }
  const answers = { ...session.answers[kind], [questionKey]: body.option_key };
  session.answers[kind] = answers;
  return {
    status: 200,
    body: { answered: Object.keys(answers).length, total: MOCK_QUESTION_SETS[kind].length, submitted: false },
  };
}

function submit(session: MockSession, kind: AssessmentKind): MockAnswer {
  if (session.submitted[kind]) return { status: 200, body: assessmentView(session, kind) };
  if (!isTurn(session, kind)) return error(409, "http_error");
  const answered = Object.keys(session.answers[kind] ?? {}).length;
  if (answered < MOCK_QUESTION_SETS[kind].length) return error(409, "http_error");
  session.submitted[kind] = true;
  if (kind === "pretest" && session.state === "started") session.state = "in_scenario";
  if (FINAL_KINDS.every((final) => session.submitted[final])) session.state = "completed";
  return { status: 200, body: assessmentView(session, kind) };
}

// --- Simulator ---

function advance(session: MockSession, body: unknown): MockAnswer {
  if (!isRecord(body) || typeof body.from_node_key !== "string" || Object.keys(body).length !== 1) {
    return error(422, "validation_error");
  }
  const node = MOCK_NODES[session.nodeKey];
  if (!MOCK_NODES[body.from_node_key]) return error(422, "http_error");
  if (body.from_node_key !== session.nodeKey) return error(409, "http_error");
  if (node.type === "intro" && !session.submitted.pretest) return error(409, "http_error");
  if (node.type === "decision" || node.type === "outcome" || !node.next) return error(409, "http_error");
  session.nodeKey = node.next;
  if (MOCK_NODES[node.next]?.type === "outcome") session.state = "outcome_reached";
  return { status: 200, body: sessionDetailView(session) };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ASSESSMENT = /^\/assessments\/(pretest|posttest|transfer|causal)(?:\/answers\/([^/]+)|\/(submit))?$/;

/** Is `/sessions/{id}...` a route of one session? Its id must be a UUID, as in the backend. */
export function isSessionId(id: string): boolean {
  return UUID.test(id);
}

/**
 * Answers the routes under `/sessions/{id}`: `rest` is what follows the id (`""`, `/advance`,
 * `/assessments/pretest/answers/pre1`…).
 */
export function sessionRoute(method: string, rest: string, session: MockSession, body: unknown): MockAnswer {
  if (method === "GET" && rest === "") return { status: 200, body: sessionDetailView(session) };
  if (method === "POST" && rest === "/advance") return advance(session, body);
  const match = ASSESSMENT.exec(rest);
  if (match) {
    const kind = match[1] as AssessmentKind;
    const questionKey = match[2] ? decodeURIComponent(match[2]) : undefined;
    if (method === "GET" && !questionKey && !match[3]) return getAssessment(session, kind);
    if (method === "PUT" && questionKey) return putAnswer(session, kind, questionKey, body);
    if (method === "POST" && match[3]) return submit(session, kind);
  }
  return error(404, "not_found");
}
