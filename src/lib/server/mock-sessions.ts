import { randomUUID } from "node:crypto";

import type {
  AssessmentKind,
  AssessmentResponse,
  SessionDetailResponse,
  SessionResponse,
  SessionState,
} from "./contracts";
import { MOCK_INTRO_NODE, MOCK_NODES, MOCK_QUESTION_SETS, MOCK_SCENARIO } from "./mock-scenario";
import { MOCK_SURVEY, isMockSurveyAnswer } from "./mock-survey";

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
  scenario: SessionResponse["scenario"];
  startedAt: string;
  isFirst: boolean;
  state: SessionState;
  nodeKey: string;
  /** Saved answers: question key → option key, by evaluation. */
  answers: Partial<Record<AssessmentKind, Record<string, string>>>;
  submitted: Partial<Record<AssessmentKind, boolean>>;
  decisions: MockDecision[];
  events: { title: string; body: string }[];
  /** The usefulness survey of this session was answered (it is offered only once). */
  surveyAnswered: boolean;
}

export function newMockSession(isFirst: boolean, overrides: Partial<MockSession> = {}): MockSession {
  return {
    id: randomUUID(),
    scenario: MOCK_SCENARIO,
    startedAt: new Date().toISOString(),
    isFirst,
    state: "started",
    nodeKey: MOCK_INTRO_NODE.key,
    answers: {},
    submitted: {},
    decisions: [],
    events: [],
    surveyAnswered: false,
    ...overrides,
  };
}

/** `SessionOut`, as the backend shows a session. */
export function sessionView(session: MockSession): SessionResponse {
  const node = MOCK_NODES[session.nodeKey] ?? MOCK_INTRO_NODE;
  const reached = PHASES.slice(0, PHASES.indexOf(session.state) + 1);
  return {
    id: session.id,
    scenario: { ...session.scenario },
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

/** Moves the session to a node: an event is recorded, and an outcome ends the case. */
function enter(session: MockSession, nodeKey: string): void {
  session.nodeKey = nodeKey;
  const node = MOCK_NODES[nodeKey];
  if (node?.type === "event") session.events.push({ title: node.title, body: node.body });
  if (node?.type === "outcome") session.state = "outcome_reached";
}

function advance(session: MockSession, body: unknown): MockAnswer {
  if (!isRecord(body) || typeof body.from_node_key !== "string" || Object.keys(body).length !== 1) {
    return error(422, "validation_error");
  }
  const node = MOCK_NODES[session.nodeKey];
  if (!MOCK_NODES[body.from_node_key]) return error(422, "http_error");
  if (body.from_node_key !== session.nodeKey) {
    // Leaving a node it already left again changes nothing.
    const left = session.decisions.some((decision) => decision.node_key === body.from_node_key);
    return left || body.from_node_key === "intro" ? { status: 200, body: sessionDetailView(session) } : error(409, "http_error");
  }
  if (node.type === "intro" && !session.submitted.pretest) return error(409, "http_error");
  if (node.type === "decision" || node.type === "outcome" || !node.next) return error(409, "http_error");
  enter(session, node.next);
  return { status: 200, body: sessionDetailView(session) };
}

function decide(session: MockSession, body: unknown): MockAnswer {
  if (
    !isRecord(body) ||
    typeof body.node_key !== "string" ||
    typeof body.option_key !== "string" ||
    !Array.isArray(body.reason_keys) ||
    !body.reason_keys.every((key) => typeof key === "string") ||
    Object.keys(body).length !== 3
  ) {
    return error(422, "validation_error");
  }
  const reasonKeys = body.reason_keys as string[];
  // The same decision again returns the confirmed one (RN-14).
  const prior = session.decisions.find((decision) => decision.node_key === body.node_key);
  if (prior) return { status: 200, body: { replayed: true, confirmed: prior, session: sessionDetailView(session) } };
  const node = MOCK_NODES[body.node_key];
  if (!node) return error(422, "http_error");
  if (body.node_key !== session.nodeKey || node.type !== "decision") return error(409, "http_error");
  const option = node.options?.find((item) => item.key === body.option_key);
  if (!option) return error(422, "http_error");
  const reasons = node.reasons ?? [];
  if (reasons.length === 0 && reasonKeys.length > 0) return error(422, "http_error");
  if (reasons.length > 0) {
    const known = reasonKeys.every((key) => reasons.some((reason) => reason.key === key));
    if (reasonKeys.length === 0 || !known || new Set(reasonKeys).size !== reasonKeys.length) {
      return error(422, "http_error");
    }
  }
  const confirmed: MockDecision = { node_key: node.key, option_key: option.key, reason_keys: reasonKeys };
  session.decisions.push(confirmed);
  enter(session, option.next ?? node.next ?? node.key);
  return { status: 200, body: { replayed: false, confirmed, session: sessionDetailView(session) } };
}

// --- Summary ---

/** One ethical code and one law, as `GET /summary` gives them (only the law has a jurisdiction). */
const MOCK_REFERENCES = [
  {
    category: "ethical",
    title: "Código de Ética y Conducta Profesional de la ACM",
    source: "ACM",
    url: "https://www.acm.org/code-of-ethics",
    section: "1.6",
    version_label: "2018",
    is_law: false,
    jurisdiction: null,
    scope_note: null,
    valid_from: null,
  },
  {
    category: "legal",
    title: "Ley de ejemplo de protección de datos",
    source: "Diario Oficial (ejemplo)",
    url: null,
    section: "Art. 6",
    version_label: null,
    is_law: true,
    jurisdiction: "México",
    scope_note: "Aplica solo en México",
    valid_from: "2025-03-21",
  },
];

function summary(session: MockSession): MockAnswer {
  if (session.state !== "completed") return error(409, "http_error");
  const decisions = session.decisions.map((decision) => {
    const node = MOCK_NODES[decision.node_key];
    const option = node.options?.find((item) => item.key === decision.option_key);
    return {
      node_key: node.key,
      title: node.title,
      option_key: decision.option_key,
      option_label: option?.label ?? "",
      reasons: (node.reasons ?? []).filter((reason) => decision.reason_keys.includes(reason.key)),
      feedback: [
        {
          category: "ethical",
          scope: "decision",
          body: "Retroalimentación de ejemplo: considera a quiénes afecta cada alternativa.",
        },
        {
          category: "professional",
          scope: "option",
          body: "Retroalimentación de ejemplo sobre la opción que elegiste.",
        },
      ],
      references: MOCK_REFERENCES,
    };
  });
  // The first event is caused by the decisions; the others are shown as risks (RF-041).
  const consequences = session.events.map((event, index) => ({
    kind: "event",
    relation_type: index === 0 ? "causal" : "risk",
    node_key: "EV_LEAK",
    title: event.title,
    explanation: event.body,
    causes: [{ node_key: "D1", title: MOCK_NODES.D1.title }],
  }));
  const results = (["pretest", ...FINAL_KINDS] as AssessmentKind[]).map((kind) => ({
    type: kind,
    score: kind === "pretest" ? 60 : 80,
    correct_count: kind === "pretest" ? 3 : MOCK_QUESTION_SETS[kind].length,
    answered: MOCK_QUESTION_SETS[kind].length,
    total: MOCK_QUESTION_SETS[kind].length,
  }));
  return {
    status: 200,
    body: {
      decisions,
      consequences,
      results,
      pretest_score: 60,
      posttest_score: 80,
      difference: 20,
      justifications: { correct_count: 1, total: 1, rubric_version: null },
    },
  };
}

// --- Download of the participant's data ---

/** A session as `GET /participants/me/data` lists it (a reduced form of the backend's). */
export function sessionExport(session: MockSession) {
  return {
    id: session.id,
    scenario_key: session.scenario.key,
    current_node_key: session.nodeKey,
    started_at: session.startedAt,
    completed_at: session.state === "completed" ? session.startedAt : null,
    is_first_session: session.isFirst,
    survey_answered: session.surveyAnswered,
    decisions: session.decisions.map((decision) => ({ ...decision })),
    assessments: (Object.keys(session.answers) as AssessmentKind[]).map((kind) => ({
      kind,
      submitted: session.submitted[kind] === true,
      answers: Object.entries(session.answers[kind] ?? {}).map(([question_key, option_key]) => ({
        question_key,
        option_key,
      })),
    })),
  };
}

// --- Survey ---

/** Offered once the session is completed and until it is answered; otherwise only `available`. */
function getSurvey(session: MockSession, excludedFromStats: boolean): MockAnswer {
  // Not offered to a participant that opposed the statistics (D-29).
  if (session.state !== "completed" || session.surveyAnswered || excludedFromStats) {
    return { status: 200, body: { available: false } };
  }
  return { status: 200, body: MOCK_SURVEY };
}

/** The body is checked first (422), then the session: unfinished or already answered is 409. */
function postSurvey(session: MockSession, body: unknown): MockAnswer {
  if (!isMockSurveyAnswer(body)) return error(422, "validation_error");
  if (session.state !== "completed" || session.surveyAnswered) return error(409, "http_error");
  session.surveyAnswered = true;
  return { status: 201, body: { submitted: true } };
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
export function sessionRoute(
  method: string,
  rest: string,
  session: MockSession,
  body: unknown,
  { excludedFromStats = false }: { excludedFromStats?: boolean } = {},
): MockAnswer {
  if (method === "GET" && rest === "") return { status: 200, body: sessionDetailView(session) };
  if (method === "POST" && rest === "/advance") return advance(session, body);
  if (method === "POST" && rest === "/decisions") return decide(session, body);
  if (method === "GET" && rest === "/summary") return summary(session);
  if (method === "GET" && rest === "/survey") return getSurvey(session, excludedFromStats);
  if (method === "POST" && rest === "/survey") return postSurvey(session, body);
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
