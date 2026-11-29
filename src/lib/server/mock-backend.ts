import "server-only";

import { createHash, randomUUID } from "node:crypto";

import {
  ENDPOINTS,
  type AuthTokens,
  type ErrorResponse,
  type LoginRequest,
  type RegisterRequest,
  type SessionResponse,
} from "./contracts";
import { decodeMockToken, issueMockTokens } from "./mock-tokens";

/**
 * Simulated backend (`MOCK_BACKEND=true`). It answers the endpoints of ./contracts.ts with sample
 * data, so login, register, refresh, logout and "mi sesión" work without the backend repo.
 *
 * Accounts live in memory and are lost when the server restarts; sessions survive because the
 * tokens carry their own data (see ./mock-tokens.ts).
 */

interface MockAccount {
  id: string;
  email: string;
  passwordHash: string;
}

interface MockState {
  accounts: Map<string, MockAccount>;
  revokedRefreshTokens: Set<string>;
}

// On globalThis so the state survives hot reloads in development.
const STATE_KEY = Symbol.for("nukyro.mockBackend");
const globalState = globalThis as typeof globalThis & { [STATE_KEY]?: MockState };

function state(): MockState {
  globalState[STATE_KEY] ??= { accounts: new Map(), revokedRefreshTokens: new Set() };
  return globalState[STATE_KEY];
}

/** Forgets every account and revoked token (tests). */
export function resetMockBackend(): void {
  globalState[STATE_KEY] = undefined;
}

const MIN_PASSWORD_LENGTH = 8;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function hash(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

function json(status: number, body?: unknown): Response {
  if (body === undefined) return new Response(null, { status });
  return Response.json(body, { status });
}

function failure(status: number, code: string, message: string): Response {
  return json(status, { error: { code, message } } satisfies ErrorResponse);
}

function readBody<T>(init: RequestInit): Partial<T> {
  if (typeof init.body !== "string") return {};
  try {
    return JSON.parse(init.body) as Partial<T>;
  } catch {
    return {};
  }
}

function bearer(init: RequestInit): string | undefined {
  const value = new Headers(init.headers).get("Authorization") ?? "";
  return value.startsWith("Bearer ") ? value.slice("Bearer ".length) : undefined;
}

function tokensFor(account: { sub: string; kind: "user" | "guest"; email?: string }): AuthTokens {
  return issueMockTokens(account);
}

function login(init: RequestInit): Response {
  const { email = "", password = "" } = readBody<LoginRequest>(init);
  const account = state().accounts.get(String(email).trim().toLowerCase());
  if (!account || account.passwordHash !== hash(String(password))) {
    return failure(401, "invalid_credentials", "The email or the password is wrong.");
  }
  return json(200, tokensFor({ sub: account.id, kind: "user", email: account.email }));
}

function register(init: RequestInit): Response {
  const body = readBody<RegisterRequest>(init);
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (!EMAIL.test(email) || password.length < MIN_PASSWORD_LENGTH) {
    return failure(422, "validation_failed", "Check the email and the password.");
  }
  if (state().accounts.has(email)) {
    return failure(409, "email_taken", "There is already an account with this email.");
  }
  const account: MockAccount = { id: `u_${randomUUID()}`, email, passwordHash: hash(password) };
  state().accounts.set(email, account);
  return json(201, tokensFor({ sub: account.id, kind: "user", email }));
}

function guest(): Response {
  return json(201, tokensFor({ sub: `g_${randomUUID()}`, kind: "guest" }));
}

function refresh(init: RequestInit): Response {
  const { refreshToken } = readBody<{ refreshToken: string }>(init);
  const payload = decodeMockToken("refresh", refreshToken);
  if (!payload || state().revokedRefreshTokens.has(payload.jti)) {
    return failure(401, "invalid_refresh_token", "The refresh token is not valid.");
  }
  // Rotation: the old refresh token cannot be used again.
  state().revokedRefreshTokens.add(payload.jti);
  return json(200, tokensFor({ sub: payload.sub, kind: payload.kind, email: payload.email }));
}

function logout(init: RequestInit): Response {
  const { refreshToken } = readBody<{ refreshToken: string }>(init);
  const payload = decodeMockToken("refresh", refreshToken);
  if (payload) state().revokedRefreshTokens.add(payload.jti);
  return json(204);
}

function me(init: RequestInit): Response {
  const payload = decodeMockToken("access", bearer(init));
  if (!payload) return failure(401, "invalid_token", "The access token is not valid.");
  const account: SessionResponse["account"] =
    payload.kind === "user"
      ? { kind: "user", id: payload.sub, email: payload.email ?? "" }
      : { kind: "guest", id: payload.sub };
  return json(200, { account, journey: { status: "not-started" } } satisfies SessionResponse);
}

/** Answers one request the way the real backend would. */
export async function mockBackend(path: string, init: RequestInit): Promise<Response> {
  const method = init.method ?? "GET";
  const route = `${method} ${path}`;
  switch (route) {
    case `POST ${ENDPOINTS.login}`:
      return login(init);
    case `POST ${ENDPOINTS.register}`:
      return register(init);
    case `POST ${ENDPOINTS.guest}`:
      return guest();
    case `POST ${ENDPOINTS.refresh}`:
      return refresh(init);
    case `POST ${ENDPOINTS.logout}`:
      return logout(init);
    case `GET ${ENDPOINTS.me}`:
      return me(init);
    default:
      return failure(404, "not_found", `The simulated backend has no ${route}.`);
  }
}
