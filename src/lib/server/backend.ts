import "server-only";

import { ENDPOINTS, type AuthTokens, type ErrorResponse, type RefreshRequest } from "./contracts";
import { mockBackend } from "./mock-backend";
import { clearSessionCookies, readSessionTokens, setSessionCookies } from "./session";

/**
 * Server-only client of the backend. Every call goes to `BACKEND_URL`, has a time limit and turns
 * any failure into a `BackendError`, so callers handle one error type.
 */

export type BackendErrorKind =
  /** The backend answered with a 4xx or 5xx. */
  | "http"
  /** No answer within `BACKEND_TIMEOUT_MS`. */
  | "timeout"
  /** The backend could not be reached. */
  | "network"
  /** The answer was not the JSON the contract expects. */
  | "invalid-response"
  /** `BACKEND_URL` is missing. */
  | "config";

export class BackendError extends Error {
  readonly kind: BackendErrorKind;
  /** HTTP status, or 0 when there was no answer. */
  readonly status: number;
  /** Error code of the contract (`invalid_credentials`, `email_taken`…) or of the BFF. */
  readonly code: string;

  constructor(kind: BackendErrorKind, status: number, code: string, message: string) {
    super(message);
    this.name = "BackendError";
    this.kind = kind;
    this.status = status;
    this.code = code;
  }
}

export function isBackendError(error: unknown): error is BackendError {
  return error instanceof BackendError;
}

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface BackendRequestOptions {
  method?: HttpMethod;
  /** Sent as JSON. */
  body?: unknown;
  /** Access token for `Authorization: Bearer`. */
  token?: string;
}

const DEFAULT_TIMEOUT_MS = 8000;

export function backendConfig() {
  return {
    url: (process.env.BACKEND_URL ?? "").replace(/\/+$/, ""),
    timeoutMs: Number(process.env.BACKEND_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS,
    /** `MOCK_BACKEND=true`: answer with ./mock-backend.ts instead of calling `BACKEND_URL`. */
    mock: process.env.MOCK_BACKEND === "true",
  };
}

function isTimeout(error: unknown): boolean {
  return error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
}

async function send(path: string, options: BackendRequestOptions): Promise<Response> {
  const config = backendConfig();
  const headers = new Headers({ Accept: "application/json" });
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
  const init: RequestInit = {
    method: options.method ?? "GET",
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
    // A redirect could carry the token to another server.
    redirect: "error",
    signal: AbortSignal.timeout(config.timeoutMs),
  };

  if (config.mock) return mockBackend(path, init);
  if (!config.url) {
    throw new BackendError("config", 0, "backend_url_missing", "BACKEND_URL is not set.");
  }
  try {
    return await fetch(`${config.url}${path}`, init);
  } catch (error) {
    if (isTimeout(error)) {
      throw new BackendError("timeout", 0, "timeout", `The backend did not answer ${path} in time.`);
    }
    throw new BackendError("network", 0, "network_error", `The backend could not be reached (${path}).`);
  }
}

function errorOf(payload: unknown, status: number): { code: string; message: string } {
  const error = (payload as Partial<ErrorResponse> | undefined)?.error;
  if (error && typeof error.code === "string") {
    return { code: error.code, message: typeof error.message === "string" ? error.message : "" };
  }
  return { code: `http_${status}`, message: `The backend answered ${status}.` };
}

async function parse<T>(response: Response): Promise<T> {
  const text = await response.text();
  let payload: unknown;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      if (response.ok) {
        throw new BackendError("invalid-response", response.status, "invalid_json", "The backend did not answer JSON.");
      }
    }
  }
  if (!response.ok) {
    const { code, message } = errorOf(payload, response.status);
    throw new BackendError("http", response.status, code, message);
  }
  return payload as T;
}

/** One call to the backend, without the session. */
export async function backendRequest<T>(path: string, options: BackendRequestOptions = {}): Promise<T> {
  return parse<T>(await send(path, options));
}

/** BFF error codes of the session (they never come from the backend). */
export const SESSION_ERRORS = {
  /** There are no session cookies. */
  none: "no_session",
  /** The refresh failed: the cookies were removed and the user must sign in again. */
  expired: "session_expired",
  /** A render needs new tokens but cannot write cookies: go through `/api/auth/refresh`. */
  refreshRequired: "refresh_required",
} as const;

function sessionError(code: string, message: string): BackendError {
  return new BackendError("http", 401, code, message);
}

export function isUnauthorized(error: unknown): error is BackendError {
  return isBackendError(error) && error.status === 401;
}

/**
 * Asks the backend for new tokens with the refresh token and stores them. If the backend refuses
 * it, the cookies are removed and a `session_expired` error is thrown.
 */
export async function renewSession(refreshToken: string): Promise<AuthTokens> {
  let tokens: AuthTokens;
  try {
    tokens = await backendRequest<AuthTokens>(ENDPOINTS.refresh, {
      method: "POST",
      body: { refreshToken } satisfies RefreshRequest,
    });
  } catch (error) {
    if (isBackendError(error) && error.kind === "http" && error.status < 500) {
      await clearSessionCookies();
      throw sessionError(SESSION_ERRORS.expired, "The session could not be renewed.");
    }
    throw error;
  }
  await setSessionCookies(tokens);
  return tokens;
}

export interface AuthorizedRequestOptions {
  /**
   * `true` in Server Actions and Route Handlers, which can write cookies: a 401 renews the tokens
   * once and repeats the call. `false` during a render, which cannot: a 401 throws
   * `refresh_required` so the caller redirects to `/api/auth/refresh`.
   */
  canRenew: boolean;
}

/**
 * One call to the backend with the access token of the session cookie. When the backend answers
 * 401 (or the access cookie already expired), the tokens are renewed a single time; if that fails
 * the cookies are removed and `session_expired` is thrown.
 */
export async function authorizedRequest<T>(
  path: string,
  options: Omit<BackendRequestOptions, "token">,
  { canRenew }: AuthorizedRequestOptions,
): Promise<T> {
  const { accessToken, refreshToken } = await readSessionTokens();
  if (!accessToken && !refreshToken) {
    throw sessionError(SESSION_ERRORS.none, "There is no session.");
  }

  const renewOnce = async (): Promise<string> => {
    if (!refreshToken) {
      if (canRenew) await clearSessionCookies();
      throw sessionError(SESSION_ERRORS.expired, "The session expired and cannot be renewed.");
    }
    if (!canRenew) {
      throw sessionError(SESSION_ERRORS.refreshRequired, "The session must be renewed first.");
    }
    return (await renewSession(refreshToken)).accessToken;
  };

  // The access cookie expires with its token, so a missing one means "renew before calling".
  if (accessToken) {
    try {
      return await backendRequest<T>(path, { ...options, token: accessToken });
    } catch (error) {
      if (!isUnauthorized(error)) throw error;
    }
  }

  const renewed = await renewOnce();
  try {
    return await backendRequest<T>(path, { ...options, token: renewed });
  } catch (error) {
    // Renewed tokens refused too: end the session instead of trying again.
    if (isUnauthorized(error)) {
      await clearSessionCookies();
      throw sessionError(SESSION_ERRORS.expired, "The backend refused the renewed session.");
    }
    throw error;
  }
}
