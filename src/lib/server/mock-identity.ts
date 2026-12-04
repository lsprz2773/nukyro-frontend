/**
 * Credentials of the simulated backend (`MOCK_BACKEND=true`). The identity tokens have the shape
 * of a JWT but are not signed, so they are only meant for development and tests. The e2e tests
 * import this file to start with a session, which is why it does not import "server-only".
 */

export interface MockIdentityClaims {
  sub: string;
  email: string;
  nickname: string;
  /** Seconds since the epoch, like a real JWT. */
  iat: number;
  exp: number;
}

/** Same lifetime as the tokens of the real identity provider: one hour. */
export const MOCK_TOKEN_TTL_SECONDS = 60 * 60;

const HEADER = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT", kid: "mock" })).toString("base64url");
const SIGNATURE = "mock";

export function issueMockIdToken(
  identity: Pick<MockIdentityClaims, "sub" | "email" | "nickname">,
  now: number = Date.now(),
): string {
  const iat = Math.floor(now / 1000);
  const claims: MockIdentityClaims = { ...identity, iat, exp: iat + MOCK_TOKEN_TTL_SECONDS };
  return `${HEADER}.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.${SIGNATURE}`;
}

/** The claims of a valid, unexpired mock token, or `null`. */
export function decodeMockIdToken(token: string | undefined, now: number = Date.now()): MockIdentityClaims | null {
  if (!token) return null;
  const [header, payload, signature] = token.split(".");
  if (header !== HEADER || signature !== SIGNATURE || !payload) return null;
  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as MockIdentityClaims;
    if (typeof claims.sub !== "string" || typeof claims.exp !== "number") return null;
    return claims.exp * 1000 > now ? claims : null;
  } catch {
    return null;
  }
}

const PARTICIPANT_PREFIX = "mockp_";

/** A participant secret the simulated backend accepts, as after the three acceptances. */
export function newMockParticipantSecret(): string {
  return `${PARTICIPANT_PREFIX}${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
}

export function isMockParticipantSecret(secret: string | undefined): secret is string {
  return Boolean(secret?.startsWith(PARTICIPANT_PREFIX) && secret.length > PARTICIPANT_PREFIX.length);
}
