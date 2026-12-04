import "server-only";

import { BACKEND_PARTICIPANT_COOKIE, type ErrorResponse } from "./contracts";
import { mockBackend } from "./mock-backend";

/**
 * Server-only client of the backend. Every call goes to `BACKEND_URL`, has a time limit and turns
 * any failure into a `BackendError`, so callers handle one error type.
 *
 * The backend has no CORS and protects every write against CSRF: it wants `Origin` equal to its
 * `NUKYRO_ORIGIN` and `X-Nukyro-Request: 1`. The BFF calls it from the server, so it sets both
 * itself (`NUKYRO_ORIGIN` here must match the backend's).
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
  /** `BACKEND_URL` or `NUKYRO_ORIGIN` is missing. */
  | "config";

export class BackendError extends Error {
  readonly kind: BackendErrorKind;
  /** HTTP status, or 0 when there was no answer. */
  readonly status: number;
  /** Error code of the contract (`unauthorized`, `documents_required`…) or of the BFF. */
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

export function isUnauthorized(error: unknown): error is BackendError {
  return isBackendError(error) && error.status === 401;
}

/** A valid account that has not accepted the three documents yet (409 `documents_required`). */
export function isDocumentsRequired(error: unknown): error is BackendError {
  return isBackendError(error) && error.code === "documents_required";
}

export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

/** Who the call is made for. When both are sent, the token wins in the backend. */
export interface BackendCredentials {
  /** Identity token of an account, sent as `Authorization: Bearer`. */
  token?: string;
  /** Secret of the participant without an account, sent as the backend's cookie. */
  participant?: string;
}

export interface BackendRequestOptions extends BackendCredentials {
  method?: HttpMethod;
  /** Sent as JSON. */
  body?: unknown;
}

/**
 * What the backend did with its participant cookie: `undefined` when it did not touch it, the new
 * secret when it set or renewed it, `null` when it removed it.
 */
export type ParticipantCookieChange = string | null | undefined;

export interface BackendResult<T> {
  data: T;
  participant: ParticipantCookieChange;
}

const DEFAULT_TIMEOUT_MS = 8000;
const SAFE_METHODS = new Set<HttpMethod>(["GET"]);

export function backendConfig() {
  return {
    url: (process.env.BACKEND_URL ?? "").replace(/\/+$/, ""),
    /** Must be the same `NUKYRO_ORIGIN` the backend was started with. */
    origin: (process.env.NUKYRO_ORIGIN ?? "").replace(/\/+$/, ""),
    timeoutMs: Number(process.env.BACKEND_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS,
    /** `MOCK_BACKEND=true`: answer with ./mock-backend.ts instead of calling `BACKEND_URL`. */
    mock: process.env.MOCK_BACKEND === "true",
  };
}

function isTimeout(error: unknown): boolean {
  return error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
}

function requestInit(options: BackendRequestOptions, origin: string, timeoutMs: number): RequestInit {
  const method = options.method ?? "GET";
  const headers = new Headers({ Accept: "application/json" });
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
  // Both may go: the token wins in the backend, and `/account/login` links the cookie's progress.
  if (options.participant) {
    headers.set("Cookie", `${BACKEND_PARTICIPANT_COOKIE}=${options.participant}`);
  }
  if (!SAFE_METHODS.has(method)) {
    headers.set("Origin", origin);
    headers.set("X-Nukyro-Request", "1");
  }
  return {
    method,
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
    cache: "no-store",
    // A redirect could carry the token to another server.
    redirect: "error",
    signal: AbortSignal.timeout(timeoutMs),
  };
}

async function send(path: string, options: BackendRequestOptions): Promise<Response> {
  const config = backendConfig();
  if (config.mock) {
    return mockBackend(path, requestInit(options, config.origin || "http://mock", config.timeoutMs));
  }
  if (!config.url) {
    throw new BackendError("config", 0, "backend_url_missing", "BACKEND_URL is not set.");
  }
  if (!config.origin) {
    throw new BackendError("config", 0, "origin_missing", "NUKYRO_ORIGIN is not set.");
  }
  try {
    return await fetch(`${config.url}${path}`, requestInit(options, config.origin, config.timeoutMs));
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

/** Reads the backend's participant cookie from the `Set-Cookie` headers of an answer. */
export function participantCookieOf(response: Response): ParticipantCookieChange {
  const headers = response.headers.getSetCookie?.() ?? [];
  for (const header of headers) {
    const [pair, ...attributes] = header.split(";").map((part) => part.trim());
    const separator = pair.indexOf("=");
    if (separator < 0 || pair.slice(0, separator) !== BACKEND_PARTICIPANT_COOKIE) continue;
    const value = pair.slice(separator + 1).replace(/^"|"$/g, "");
    const removed = attributes.some((attribute) => {
      const [name, raw = ""] = attribute.split("=");
      const key = name.trim().toLowerCase();
      if (key === "max-age") return Number(raw) <= 0;
      if (key === "expires") return Date.parse(raw) <= Date.now();
      return false;
    });
    return removed || !value ? null : value;
  }
  return undefined;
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

/** One call to the backend, with what it did to the participant cookie. */
export async function backendCall<T>(
  path: string,
  options: BackendRequestOptions = {},
): Promise<BackendResult<T>> {
  const response = await send(path, options);
  const participant = participantCookieOf(response);
  return { data: await parse<T>(response), participant };
}

/** One call to the backend when only the answer matters. */
export async function backendRequest<T>(path: string, options: BackendRequestOptions = {}): Promise<T> {
  return (await backendCall<T>(path, options)).data;
}
