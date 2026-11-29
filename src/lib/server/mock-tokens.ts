/**
 * Tokens of the simulated backend (`MOCK_BACKEND=true`). They are readable JSON, not signed, so
 * they are only meant for development and tests. The e2e tests import this file to start with a
 * session, which is why it does not import "server-only".
 */

export type MockTokenType = "access" | "refresh";

export interface MockTokenPayload {
  /** Account id. */
  sub: string;
  kind: "user" | "guest";
  email?: string;
  /** Expiry, in milliseconds since the epoch. */
  exp: number;
  /** Makes every token unique, so a refresh token can be revoked on its own. */
  jti: string;
}

/** Same lifetimes a real backend would use: 15 minutes and 7 days. */
export const MOCK_ACCESS_TTL_SECONDS = 15 * 60;
export const MOCK_REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;

const PREFIX = "mock";

export function encodeMockToken(type: MockTokenType, payload: MockTokenPayload): string {
  return `${PREFIX}.${type}.${Buffer.from(JSON.stringify(payload)).toString("base64url")}`;
}

/** The payload of a valid, unexpired token of that type, or `null`. */
export function decodeMockToken(
  type: MockTokenType,
  token: string | undefined,
  now: number = Date.now(),
): MockTokenPayload | null {
  if (!token) return null;
  const [prefix, tokenType, body] = token.split(".");
  if (prefix !== PREFIX || tokenType !== type || !body) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as MockTokenPayload;
    if (typeof payload.sub !== "string" || typeof payload.exp !== "number") return null;
    return payload.exp > now ? payload : null;
  } catch {
    return null;
  }
}

/** Access and refresh tokens for an account, as the simulated backend issues them. */
export function issueMockTokens(
  account: Pick<MockTokenPayload, "sub" | "kind" | "email">,
  now: number = Date.now(),
) {
  const jti = () => Math.random().toString(36).slice(2) + now.toString(36);
  return {
    tokenType: "Bearer" as const,
    accessToken: encodeMockToken("access", {
      ...account,
      exp: now + MOCK_ACCESS_TTL_SECONDS * 1000,
      jti: jti(),
    }),
    expiresIn: MOCK_ACCESS_TTL_SECONDS,
    refreshToken: encodeMockToken("refresh", {
      ...account,
      exp: now + MOCK_REFRESH_TTL_SECONDS * 1000,
      jti: jti(),
    }),
    refreshExpiresIn: MOCK_REFRESH_TTL_SECONDS,
  };
}
