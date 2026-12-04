import "server-only";

import { randomUUID } from "node:crypto";

import {
  BACKEND_PARTICIPANT_COOKIE,
  ENDPOINTS,
  type AcceptanceRequest,
  type AccountResponse,
  type EntryResponse,
  type ErrorResponse,
  type LoginRequest,
  type LoginResponse,
  type SessionRequest,
  type SessionsResponse,
} from "./contracts";
import { decodeMockIdToken, isMockParticipantSecret, newMockParticipantSecret } from "./mock-identity";
import { MOCK_PRACTICE_SCENARIO, MOCK_SCENARIO } from "./mock-scenario";
import {
  isSessionId,
  newMockSession,
  sessionExport,
  sessionRoute,
  sessionView,
  type MockSession,
} from "./mock-sessions";

export type { MockSession } from "./mock-sessions";

/**
 * Simulated backend (`MOCK_BACKEND=true`). It answers the paths of ./contracts.ts the way
 * nukyro-backend 1.0.0 does (same statuses, error codes, participant cookie and CSRF check), with
 * sample data, so the app works without the backend repo.
 *
 * Everything lives in memory and is lost when the server restarts. A participant secret made by
 * `newMockParticipantSecret` is accepted even if this server never saw it (the e2e tests start
 * with one), as if its three acceptances were already stored.
 */

export const MOCK_DOCUMENT_VERSION = "MOCK-1";

export const MOCK_ENTRY: EntryResponse = {
  demo: true,
  privacy_notice: {
    marker: "Ejemplo, sin validez legal",
    version: MOCK_DOCUMENT_VERSION,
    controller: "Equipo Nukyro (ejemplo)",
    categories: ["Identificador aleatorio del navegador", "Decisiones tomadas en el caso"],
    purposes: ["Operar el simulador", "Elaborar estadísticas agregadas y anónimas"],
    retention: "Plazo de ejemplo de 90 días",
    contact: "privacidad@example.test",
  },
  documents: [
    {
      type: "privacy_notice",
      version: MOCK_DOCUMENT_VERSION,
      title: "Aviso de privacidad (ejemplo)",
      text: "Texto de ejemplo del aviso de privacidad. El definitivo llega del backend.",
    },
    {
      type: "terms",
      version: MOCK_DOCUMENT_VERSION,
      title: "Términos y condiciones (ejemplo)",
      text: "Texto de ejemplo de los términos y condiciones. Los definitivos llegan del backend.",
    },
  ],
  scenarios: [{ key: MOCK_SCENARIO.key, title: MOCK_SCENARIO.title }],
};

interface MockAccount {
  sub: string;
  email: string;
  nickname: string;
  newsletter_opt_in: boolean;
  surveys_opt_in: boolean;
  participantId?: string;
}

interface MockState {
  /** Participant id by secret (participants without an account). */
  secrets: Map<string, string>;
  /** Accounts by subject of the identity token. */
  accounts: Map<string, MockAccount>;
  /** Sessions by participant id, oldest first (as `GET /sessions` lists them). */
  sessions: Map<string, MockSession[]>;
  /** Secrets whose progress moved to an account or was erased: the backend no longer knows them. */
  retired: Set<string>;
  /** Participants that opposed the statistical use of their data (`exclude_from_stats`). */
  excluded: Set<string>;
  /** When each participant accepted the documents. */
  acceptedAt: Map<string, string>;
}

// On globalThis so the state survives hot reloads in development.
const STATE_KEY = Symbol.for("nukyro.mockBackend");
const globalState = globalThis as typeof globalThis & { [STATE_KEY]?: MockState };

function state(): MockState {
  globalState[STATE_KEY] ??= {
    secrets: new Map(),
    accounts: new Map(),
    sessions: new Map(),
    retired: new Set(),
    excluded: new Set(),
    acceptedAt: new Map(),
  };
  return globalState[STATE_KEY];
}

/** Forgets every participant, account and session (tests). */
export function resetMockBackend(): void {
  globalState[STATE_KEY] = undefined;
}

// --- Answers ---

const PARTICIPANT_COOKIE_ATTRIBUTES = "Path=/; Secure; HttpOnly; SameSite=lax";

function json(status: number, body?: unknown, setCookie?: string, extra: Record<string, string> = {}): Response {
  const headers = new Headers({ "Cache-Control": "no-store", ...extra });
  if (setCookie) headers.append("Set-Cookie", setCookie);
  if (body === undefined) return new Response(null, { status, headers });
  headers.set("Content-Type", "application/json");
  return new Response(JSON.stringify(body), { status, headers });
}

function failure(status: number, code: string): Response {
  return json(status, { error: { code, message: "Solicitud no válida" } } satisfies ErrorResponse);
}

const unauthorized = () => failure(401, "unauthorized");
const invalid = () => failure(422, "validation_error");

function setParticipant(secret: string): string {
  return `${BACKEND_PARTICIPANT_COOKIE}=${secret}; Max-Age=${30 * 24 * 60 * 60}; ${PARTICIPANT_COOKIE_ATTRIBUTES}`;
}

function removeParticipant(): string {
  return `${BACKEND_PARTICIPANT_COOKIE}=""; Max-Age=0; ${PARTICIPANT_COOKIE_ATTRIBUTES}`;
}

function readBody(init: RequestInit): unknown {
  if (typeof init.body !== "string") return undefined;
  try {
    return JSON.parse(init.body);
  } catch {
    return undefined;
  }
}

// --- Who is calling ---

type Caller =
  | { kind: "none" }
  /** The `Authorization` header came but its token is not valid: never falls back to the cookie. */
  | { kind: "invalid-token" }
  | { kind: "account"; sub: string; email: string; nickname: string }
  | { kind: "participant"; secret: string };

function callerOf(init: RequestInit): Caller {
  const headers = new Headers(init.headers);
  const authorization = headers.get("Authorization");
  if (authorization !== null) {
    const claims = decodeMockIdToken(authorization.replace(/^Bearer /, ""));
    return claims ? { kind: "account", ...claims } : { kind: "invalid-token" };
  }
  const cookie = headers.get("Cookie") ?? "";
  const secret = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${BACKEND_PARTICIPANT_COOKIE}=`))
    ?.slice(BACKEND_PARTICIPANT_COOKIE.length + 1);
  return secret ? { kind: "participant", secret } : { kind: "none" };
}

/** Participant id of a cookie, or `undefined` when the backend would not know it. */
function participantOfSecret(secret: string): string | undefined {
  const known = state().secrets.get(secret);
  if (known) return known;
  if (!isMockParticipantSecret(secret) || state().retired.has(secret)) return undefined;
  const id = randomUUID();
  state().secrets.set(secret, id);
  state().acceptedAt.set(id, new Date().toISOString());
  return id;
}

/** Participant id of the caller, or the error answer the backend gives instead. */
function participantOf(caller: Caller): string | Response {
  if (caller.kind === "account") {
    const account = state().accounts.get(caller.sub);
    if (!account) return unauthorized(); // POST /account/login first
    // A valid account that has not accepted the three documents yet.
    return account.participantId ?? failure(409, "documents_required");
  }
  if (caller.kind === "participant") return participantOfSecret(caller.secret) ?? unauthorized();
  return unauthorized();
}

// --- Routes ---

function publishedScenarios() {
  return process.env.MOCK_MULTIPLE_SCENARIOS === "true" ? [MOCK_PRACTICE_SCENARIO, MOCK_SCENARIO] : [MOCK_SCENARIO];
}

function entry(): Response {
  return json(200, { ...MOCK_ENTRY, scenarios: publishedScenarios() });
}

function isAcceptance(body: unknown): body is AcceptanceRequest {
  const value = body as Partial<AcceptanceRequest> | undefined;
  return (
    typeof value?.age_confirmed === "boolean" &&
    typeof value.privacy_notice_version === "string" &&
    typeof value.terms_version === "string" &&
    Object.keys(value).length === 3
  );
}

function createParticipant(init: RequestInit): Response {
  const body = readBody(init);
  if (!isAcceptance(body)) return invalid();
  if (
    !body.age_confirmed ||
    body.privacy_notice_version !== MOCK_DOCUMENT_VERSION ||
    body.terms_version !== MOCK_DOCUMENT_VERSION
  ) {
    return failure(422, "http_error");
  }
  const caller = callerOf(init);
  if (caller.kind === "invalid-token") return unauthorized();
  if (caller.kind === "account") {
    const account = state().accounts.get(caller.sub);
    if (!account) return unauthorized(); // POST /account/login first
    if (account.participantId) return json(200, { status: "existing" });
    account.participantId = randomUUID();
    state().acceptedAt.set(account.participantId, new Date().toISOString());
    return json(201, { status: "created" });
  }
  if (caller.kind === "participant" && participantOfSecret(caller.secret)) {
    return json(200, { status: "existing" }, setParticipant(caller.secret));
  }
  const secret = newMockParticipantSecret();
  const id = randomUUID();
  state().secrets.set(secret, id);
  state().acceptedAt.set(id, new Date().toISOString());
  return json(201, { status: "created" }, setParticipant(secret));
}

function accountLogin(init: RequestInit): Response {
  const caller = callerOf(init);
  if (caller.kind !== "account") return unauthorized();
  const body = (readBody(init) ?? {}) as Partial<LoginRequest>;
  let account = state().accounts.get(caller.sub);
  if (!account) {
    account = {
      sub: caller.sub,
      email: caller.email,
      nickname: caller.nickname,
      newsletter_opt_in: body.newsletter_opt_in === true,
      surveys_opt_in: body.surveys_opt_in === true,
    };
    state().accounts.set(caller.sub, account);
  } else {
    account.email = caller.email;
    account.nickname = caller.nickname;
  }
  // The progress of this browser moves to the account, and its cookie is removed.
  const cookie = callerOfCookie(init);
  const browserParticipant = cookie ? state().secrets.get(cookie) : undefined;
  let linked = false;
  if (cookie && browserParticipant && !account.participantId) {
    account.participantId = browserParticipant;
    state().secrets.delete(cookie);
    state().retired.add(cookie);
    linked = true;
  }
  const answer: LoginResponse = {
    nickname: account.nickname,
    has_participant: Boolean(account.participantId),
    linked,
  };
  return json(200, answer, removeParticipant());
}

/** The participant cookie even when a token came too (`/account/login` links it). */
function callerOfCookie(init: RequestInit): string | undefined {
  const headers = new Headers(init.headers);
  headers.delete("Authorization");
  const caller = callerOf({ headers });
  return caller.kind === "participant" ? caller.secret : undefined;
}

function getAccount(init: RequestInit): Response {
  const caller = callerOf(init);
  if (caller.kind !== "account") return unauthorized();
  const account = state().accounts.get(caller.sub);
  if (!account) return unauthorized();
  const { email, nickname, newsletter_opt_in, surveys_opt_in } = account;
  return json(200, { email, nickname, newsletter_opt_in, surveys_opt_in } satisfies AccountResponse);
}

/** The participant cookie is renewed on every call made with it, as the backend does. */
function renewOf(caller: Caller): string | undefined {
  return caller.kind === "participant" ? setParticipant(caller.secret) : undefined;
}

function listSessions(init: RequestInit): Response {
  const caller = callerOf(init);
  const participant = participantOf(caller);
  if (participant instanceof Response) return participant;
  const sessions = (state().sessions.get(participant) ?? []).map(sessionView);
  return json(200, { sessions } satisfies SessionsResponse, renewOf(caller));
}

function isSessionRequest(body: unknown): body is SessionRequest {
  const value = body as Partial<SessionRequest> | undefined;
  return (
    typeof value?.scenario_key === "string" &&
    value.scenario_key.length > 0 &&
    typeof value.self_reported_first === "boolean" &&
    Object.keys(value).length === 2
  );
}

function startSession(init: RequestInit): Response {
  const body = readBody(init);
  if (!isSessionRequest(body)) return invalid();
  const caller = callerOf(init);
  const participant = participantOf(caller);
  if (participant instanceof Response) return participant;
  const scenario = publishedScenarios().find(({ key }) => key === body.scenario_key);
  if (!scenario) return failure(404, "not_found");
  const list = state().sessions.get(participant) ?? [];
  const session = newMockSession(list.length === 0, { scenario });
  state().sessions.set(participant, [...list, session]);
  return json(201, sessionView(session), renewOf(caller));
}

// --- Rights of the participant ("Mis datos") ---

/**
 * Participant id for the download and the erasure, which are only for participants without an
 * account: an account gets 403 (its rights go through a request to the controller).
 */
function anonymousParticipant(caller: Caller): string | Response {
  if (caller.kind === "invalid-token") return unauthorized();
  if (caller.kind === "account") {
    return state().accounts.has(caller.sub) ? failure(403, "forbidden") : unauthorized();
  }
  return participantOf(caller);
}

/** `GET /participants/me/data`: the participant's own history, as a JSON attachment. */
function exportData(init: RequestInit): Response {
  const caller = callerOf(init);
  const participant = anonymousParticipant(caller);
  if (participant instanceof Response) return participant;
  const acceptedAt = state().acceptedAt.get(participant) ?? new Date(0).toISOString();
  const body = {
    exclude_from_stats: state().excluded.has(participant),
    acceptances: ["privacy_notice", "terms"].map((type) => ({
      document_type: type,
      document_version: MOCK_DOCUMENT_VERSION,
      accepted_at: acceptedAt,
    })),
    sessions: (state().sessions.get(participant) ?? []).map(sessionExport),
  };
  return json(200, body, renewOf(caller), { "Content-Disposition": 'attachment; filename="nukyro-data.json"' });
}

/** `DELETE /participants/me/data`: erases the participant and removes its cookie. */
function eraseData(init: RequestInit): Response {
  const caller = callerOf(init);
  const participant = anonymousParticipant(caller);
  if (participant instanceof Response) return participant;
  state().sessions.delete(participant);
  state().excluded.delete(participant);
  state().acceptedAt.delete(participant);
  if (caller.kind === "participant") {
    state().secrets.delete(caller.secret);
    state().retired.add(caller.secret);
  }
  return json(204, undefined, removeParticipant());
}

/** `PUT /participants/me/statistics-opposition`: with or without an account; repeating it changes nothing. */
function opposeStatistics(init: RequestInit): Response {
  const caller = callerOf(init);
  if (caller.kind === "account") {
    const participant = state().accounts.get(caller.sub)?.participantId;
    if (!participant) return unauthorized();
    state().excluded.add(participant);
    return json(204);
  }
  const participant = participantOf(caller);
  if (participant instanceof Response) return participant;
  state().excluded.add(participant);
  return json(204, undefined, renewOf(caller));
}

/** Answers one request the way the real backend would. */
export async function mockBackend(path: string, init: RequestInit): Promise<Response> {
  const method = init.method ?? "GET";
  const headers = new Headers(init.headers);
  if (method !== "GET" && headers.get("X-Nukyro-Request") !== "1") return failure(403, "forbidden");

  switch (`${method} ${path}`) {
    case `GET ${ENDPOINTS.health}`:
      return json(200, { status: "ok" });
    case `GET ${ENDPOINTS.entry}`:
      return entry();
    case `POST ${ENDPOINTS.participants}`:
      return createParticipant(init);
    case `POST ${ENDPOINTS.accountLogin}`:
      return accountLogin(init);
    case `GET ${ENDPOINTS.account}`:
      return getAccount(init);
    case `GET ${ENDPOINTS.sessions}`:
      return listSessions(init);
    case `POST ${ENDPOINTS.sessions}`:
      return startSession(init);
    case `GET ${ENDPOINTS.myData}`:
      return exportData(init);
    case `DELETE ${ENDPOINTS.myData}`:
      return eraseData(init);
    case `PUT ${ENDPOINTS.statisticsOpposition}`:
      return opposeStatistics(init);
    default:
      return oneSession(method, path, init);
  }
}

const SESSION_PATH = new RegExp("^" + ENDPOINTS.sessions + "/([^/]+)(/.*)?$");

/** Routes of one session: `/sessions/{id}`, its simulator and its evaluations. */
function oneSession(method: string, path: string, init: RequestInit): Response {
  const match = SESSION_PATH.exec(path);
  if (!match) return failure(404, "not_found");
  const caller = callerOf(init);
  const participant = participantOf(caller);
  if (participant instanceof Response) return participant;
  const id = decodeURIComponent(match[1]);
  const session = isSessionId(id)
    ? state().sessions.get(participant)?.find((item) => item.id === id)
    : undefined;
  // Another participant's session looks the same as one that does not exist.
  if (!session) return failure(404, "not_found");
  const answer = sessionRoute(method, match[2] ?? "", session, readBody(init), {
    excludedFromStats: state().excluded.has(participant),
  });
  return json(answer.status, answer.body, renewOf(caller));
}

/** Test helper: stores a session for a participant secret or an account subject. */
export function addMockSession(
  owner: { secret?: string; sub?: string },
  overrides: Partial<MockSession> = {},
): MockSession {
  const participant = owner.secret
    ? participantOfSecret(owner.secret)
    : owner.sub
      ? state().accounts.get(owner.sub)?.participantId
      : undefined;
  if (!participant) throw new Error("Unknown participant.");
  const list = state().sessions.get(participant) ?? [];
  const session = newMockSession(list.length === 0, overrides);
  state().sessions.set(participant, [...list, session]);
  return session;
}
