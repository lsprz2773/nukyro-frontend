import "server-only";

import { createHash } from "node:crypto";

import { backendConfig } from "./backend";
import {
  cognitoConfirmForgotPassword,
  cognitoConfirmSignUp,
  cognitoForgotPassword,
  cognitoRefresh,
  cognitoResendCode,
  cognitoSignIn,
  cognitoSignUp,
  isCognitoError,
} from "./cognito";
import { issueMockIdToken } from "./mock-identity";

/**
 * Where the identity token of an account comes from. The backend never receives an email or a
 * password: it receives the `id_token` of the identity provider (Amazon Cognito in production) and
 * checks it. This is the only module that knows the provider, so moving from the local issuer to
 * Cognito does not touch the views.
 *
 * `IDENTITY_PROVIDER`:
 * - `mock`: in-memory accounts with password, for `MOCK_BACKEND=true` (the default there).
 * - `dev-issuer`: the simulated issuer of the backend repo (`IDENTITY_ISSUER_URL`, the default
 *   with the real backend). It does not check passwords: it is for local development only.
 * - `cognito`: Amazon Cognito (`COGNITO_REGION`, `COGNITO_CLIENT_ID`). Sign up emails a code that
 *   has to be confirmed before signing in; the refresh token renews the identity token.
 */

export type IdentityErrorCode =
  /** Wrong email or password. */
  | "invalid_credentials"
  /** There is already an account with that email. */
  | "email_taken"
  /** The provider did not answer. */
  | "unavailable"
  /** The provider is not set up (missing URL or Cognito config). */
  | "not_configured"
  /** The account exists but its email is not confirmed yet (Cognito). */
  | "not_confirmed"
  /** The confirmation or reset code is wrong. */
  | "code_invalid"
  /** The code expired. */
  | "code_expired"
  /** The password does not follow the policy of the provider. */
  | "password_policy"
  /** Too many attempts. */
  | "too_many_attempts"
  /** The provider refused the data (for example a malformed email). */
  | "invalid_data"
  /** This provider does not have the flow (for example password reset with the dev issuer). */
  | "not_supported";

export class IdentityError extends Error {
  readonly code: IdentityErrorCode;

  constructor(code: IdentityErrorCode, message: string) {
    super(message);
    this.name = "IdentityError";
    this.code = code;
  }
}

export function isIdentityError(error: unknown): error is IdentityError {
  return error instanceof IdentityError;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface NewAccount extends Credentials {
  nickname: string;
}

export interface Tokens {
  /** `id_token` for the backend. */
  idToken: string;
  /** Renews the identity token without asking for the password again (Cognito only). */
  refreshToken?: string;
}

export type SignUpResult =
  /** The provider signs the account in right away (mock and dev issuer). */
  | { status: "signed_in"; tokens: Tokens }
  /** Cognito emailed a code: the account works after `confirmSignUp`. */
  | { status: "confirmation_required" };

export interface IdentityProvider {
  /** The tokens of an existing account. */
  signIn(credentials: Credentials): Promise<Tokens>;
  /** Creates the account. */
  signUp(account: NewAccount): Promise<SignUpResult>;
  /** Checks the code emailed on sign up. */
  confirmSignUp(email: string, code: string): Promise<void>;
  /** Emails the sign-up code again. */
  resendCode(email: string): Promise<void>;
  /** Emails a code to choose a new password. */
  forgotPassword(email: string): Promise<void>;
  /** Sets the new password with the emailed code. */
  confirmForgotPassword(email: string, code: string, password: string): Promise<void>;
  /** A new identity token, or `null` if this provider has no refresh. */
  refresh(refreshToken: string): Promise<Tokens | null>;
}

/** Code the `mock` provider accepts in its password reset (tests and development only). */
export const MOCK_RESET_CODE = "000000";

function notSupported(): never {
  throw new IdentityError("not_supported", "This identity provider does not have this flow.");
}

export type IdentityProviderName = "mock" | "dev-issuer" | "cognito";

export function identityProviderName(): IdentityProviderName {
  const name = process.env.IDENTITY_PROVIDER;
  if (name === "mock" || name === "dev-issuer" || name === "cognito") return name;
  return backendConfig().mock ? "mock" : "dev-issuer";
}

/** The backend wants a nickname of 1 to 40 characters in the token. */
export const MAX_NICKNAME_LENGTH = 40;

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function hash(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

/** The same email always gets the same subject, as with a real provider. */
export function subjectOf(email: string): string {
  const hex = hash(`nukyro:${normalizeEmail(email)}`);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

/** Nickname for an account whose nickname is not known (the part of the email before the @). */
export function defaultNickname(email: string): string {
  return (normalizeEmail(email).split("@")[0] || "Participante").slice(0, MAX_NICKNAME_LENGTH);
}

// --- In-memory state of the local providers (lost when the server restarts) ---

interface LocalAccount {
  passwordHash: string;
  nickname: string;
}

interface LocalState {
  /** Accounts of the `mock` provider, by email. */
  accounts: Map<string, LocalAccount>;
  /** Nicknames given on sign-up with the `dev-issuer`, by email. */
  nicknames: Map<string, string>;
}

// On globalThis so the state survives hot reloads in development.
const STATE_KEY = Symbol.for("nukyro.identityProvider");
const globalState = globalThis as typeof globalThis & { [STATE_KEY]?: LocalState };

function state(): LocalState {
  globalState[STATE_KEY] ??= { accounts: new Map(), nicknames: new Map() };
  return globalState[STATE_KEY];
}

/** Forgets every local account (tests). */
export function resetIdentityProvider(): void {
  globalState[STATE_KEY] = undefined;
}

const mockProvider: IdentityProvider = {
  async signIn({ email, password }) {
    const key = normalizeEmail(email);
    const account = state().accounts.get(key);
    if (!account || account.passwordHash !== hash(password)) {
      throw new IdentityError("invalid_credentials", "The email or the password is wrong.");
    }
    return { idToken: issueMockIdToken({ sub: subjectOf(key), email: key, nickname: account.nickname }) };
  },
  async signUp({ email, password, nickname }) {
    const key = normalizeEmail(email);
    if (state().accounts.has(key)) {
      throw new IdentityError("email_taken", "There is already an account with this email.");
    }
    state().accounts.set(key, { passwordHash: hash(password), nickname });
    return { status: "signed_in", tokens: { idToken: issueMockIdToken({ sub: subjectOf(key), email: key, nickname }) } };
  },
  confirmSignUp: async () => undefined,
  resendCode: async () => undefined,
  // The mock emails nothing: the reset code is always MOCK_RESET_CODE.
  forgotPassword: async () => undefined,
  async confirmForgotPassword(email, code, password) {
    if (code !== MOCK_RESET_CODE) throw new IdentityError("code_invalid", "The code is wrong.");
    const account = state().accounts.get(normalizeEmail(email));
    if (account) account.passwordHash = hash(password);
  },
  refresh: async () => null,
};

async function issuerToken(email: string, nickname: string): Promise<string> {
  const url = (process.env.IDENTITY_ISSUER_URL ?? "").replace(/\/+$/, "");
  if (!url) throw new IdentityError("not_configured", "IDENTITY_ISSUER_URL is not set.");
  let response: Response;
  try {
    response = await fetch(`${url}/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ sub: subjectOf(email), email: normalizeEmail(email), nickname }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(backendConfig().timeoutMs),
    });
  } catch {
    throw new IdentityError("unavailable", "The identity issuer could not be reached.");
  }
  const body = (await response.json().catch(() => null)) as { id_token?: unknown } | null;
  if (!response.ok || typeof body?.id_token !== "string") {
    throw new IdentityError("unavailable", `The identity issuer answered ${response.status}.`);
  }
  return body.id_token;
}

/** The simulated issuer signs any email: the password is not checked (local development only). */
const devIssuerProvider: IdentityProvider = {
  async signIn({ email }) {
    const nickname = state().nicknames.get(normalizeEmail(email)) ?? defaultNickname(email);
    return { idToken: await issuerToken(email, nickname) };
  },
  async signUp({ email, nickname }) {
    state().nicknames.set(normalizeEmail(email), nickname);
    return { status: "signed_in", tokens: { idToken: await issuerToken(email, nickname) } };
  },
  confirmSignUp: async () => undefined,
  resendCode: async () => undefined,
  forgotPassword: async () => notSupported(),
  confirmForgotPassword: async () => notSupported(),
  refresh: async () => null,
};

/** Runs a Cognito call and turns its errors into identity errors with the same code. */
async function viaCognito<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (isCognitoError(error)) throw new IdentityError(error.code, error.message);
    throw new IdentityError("unavailable", "Cognito failed.");
  }
}

const cognitoProvider: IdentityProvider = {
  signIn: ({ email, password }) => viaCognito(() => cognitoSignIn(normalizeEmail(email), password)),
  signUp: ({ email, password, nickname }) =>
    viaCognito(async () => {
      const key = normalizeEmail(email);
      const { confirmed } = await cognitoSignUp(key, password, nickname);
      if (!confirmed) return { status: "confirmation_required" } as const;
      return { status: "signed_in", tokens: await cognitoSignIn(key, password) } as const;
    }),
  confirmSignUp: (email, code) => viaCognito(() => cognitoConfirmSignUp(normalizeEmail(email), code)),
  resendCode: (email) => viaCognito(() => cognitoResendCode(normalizeEmail(email))),
  forgotPassword: (email) => viaCognito(() => cognitoForgotPassword(normalizeEmail(email))),
  confirmForgotPassword: (email, code, password) =>
    viaCognito(() => cognitoConfirmForgotPassword(normalizeEmail(email), code, password)),
  refresh: (refreshToken) => viaCognito(() => cognitoRefresh(refreshToken)),
};

export function identityProvider(): IdentityProvider {
  switch (identityProviderName()) {
    case "mock":
      return mockProvider;
    case "cognito":
      return cognitoProvider;
    default:
      return devIssuerProvider;
  }
}
