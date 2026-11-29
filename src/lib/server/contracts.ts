/**
 * Contract between the BFF (this Next app) and the backend. Every request and response the BFF
 * sends or expects is typed here, so connecting the real backend means changing `BACKEND_URL`
 * and adjusting these types. The endpoints are described in docs/backend/bff-contract.md.
 *
 * The tokens only travel between Next and the backend: the browser never sees them.
 */

/** Paths of the backend, relative to `BACKEND_URL`. */
export const ENDPOINTS = {
  login: "/auth/login",
  register: "/auth/register",
  guest: "/auth/guest",
  refresh: "/auth/refresh",
  logout: "/auth/logout",
  me: "/auth/me",
} as const;

// --- Requests ---

/** `POST /auth/login`. */
export interface LoginRequest {
  email: string;
  password: string;
}

/** `POST /auth/register`. */
export interface RegisterRequest {
  email: string;
  password: string;
  /** "He leído el Aviso de privacidad (opcional)". */
  privacyNoticeRead: boolean;
}

/** `POST /auth/refresh`. */
export interface RefreshRequest {
  refreshToken: string;
}

/** `POST /auth/logout` (with `Authorization: Bearer <accessToken>`). */
export interface LogoutRequest {
  refreshToken: string;
}

// --- Responses ---

/** Answer of login, register, guest and refresh. */
export interface AuthTokens {
  tokenType: "Bearer";
  accessToken: string;
  /** Lifetime of the access token, in seconds. */
  expiresIn: number;
  refreshToken: string;
  /** Lifetime of the refresh token, in seconds. */
  refreshExpiresIn: number;
}

/** Who owns the session: a registered account or a guest ("Continuar sin cuenta"). */
export type Account =
  | { kind: "user"; id: string; email: string }
  | { kind: "guest"; id: string };

/** Where the participant is in the experience (drives the welcome view). */
export type JourneyStatus = "not-started" | "in-progress" | "finished";

/** `GET /auth/me`. */
export interface SessionResponse {
  account: Account;
  journey: { status: JourneyStatus };
}

/** Error codes the BFF reacts to. Any other code is shown as a generic error. */
export type BackendErrorCode =
  | "invalid_credentials"
  | "email_taken"
  | "validation_failed"
  | "invalid_token"
  | "invalid_refresh_token";

/** Body of every error answer (4xx and 5xx). */
export interface ErrorResponse {
  error: { code: BackendErrorCode | (string & {}); message: string };
}
