import "server-only";

import { createHash } from "node:crypto";

import { backendConfig } from "./backend";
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
 * - `cognito`: pending until there is a Cognito user pool.
 */

export type IdentityErrorCode =
  /** Wrong email or password. */
  | "invalid_credentials"
  /** There is already an account with that email. */
  | "email_taken"
  /** The provider did not answer. */
  | "unavailable"
  /** The provider is not set up (missing URL, or Cognito). */
  | "not_configured";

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

export interface IdentityProvider {
  /** The identity token of an existing account. */
  signIn(credentials: Credentials): Promise<string>;
  /** Creates the account and returns its identity token. */
  signUp(account: NewAccount): Promise<string>;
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
    return issueMockIdToken({ sub: subjectOf(key), email: key, nickname: account.nickname });
  },
  async signUp({ email, password, nickname }) {
    const key = normalizeEmail(email);
    if (state().accounts.has(key)) {
      throw new IdentityError("email_taken", "There is already an account with this email.");
    }
    state().accounts.set(key, { passwordHash: hash(password), nickname });
    return issueMockIdToken({ sub: subjectOf(key), email: key, nickname });
  },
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
    return issuerToken(email, nickname);
  },
  async signUp({ email, nickname }) {
    state().nicknames.set(normalizeEmail(email), nickname);
    return issuerToken(email, nickname);
  },
};

const cognitoProvider: IdentityProvider = {
  async signIn() {
    throw new IdentityError("not_configured", "Cognito is not set up yet.");
  },
  async signUp() {
    throw new IdentityError("not_configured", "Cognito is not set up yet.");
  },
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
