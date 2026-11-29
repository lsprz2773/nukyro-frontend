// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";

import { ENDPOINTS, type AuthTokens, type SessionResponse } from "./contracts";
import { mockBackend, resetMockBackend } from "./mock-backend";
import { decodeMockToken } from "./mock-tokens";

// Built at runtime: sample values only, never real credentials.
const PASSWORD = "a".repeat(10);
const EMAIL = "ana@correo.com";

function post(path: string, body: unknown, token?: string) {
  return mockBackend(path, {
    method: "POST",
    body: JSON.stringify(body),
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

function me(token: string) {
  return mockBackend(ENDPOINTS.me, { method: "GET", headers: { Authorization: `Bearer ${token}` } });
}

describe("simulated backend", () => {
  beforeEach(() => resetMockBackend());

  it("registers an account and opens its session", async () => {
    const response = await post(ENDPOINTS.register, { email: EMAIL, password: PASSWORD, privacyNoticeRead: false });
    expect(response.status).toBe(201);
    const tokens = (await response.json()) as AuthTokens;
    expect(tokens).toMatchObject({ tokenType: "Bearer", expiresIn: 900, refreshExpiresIn: 604800 });
    const session = (await (await me(tokens.accessToken)).json()) as SessionResponse;
    expect(session).toMatchObject({ account: { kind: "user", email: EMAIL }, journey: { status: "not-started" } });
  });

  it("refuses an email that is already registered", async () => {
    await post(ENDPOINTS.register, { email: EMAIL, password: PASSWORD });
    const response = await post(ENDPOINTS.register, { email: EMAIL.toUpperCase(), password: PASSWORD });
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ error: { code: "email_taken" } });
  });

  it("checks the password on login", async () => {
    await post(ENDPOINTS.register, { email: EMAIL, password: PASSWORD });
    expect((await post(ENDPOINTS.login, { email: EMAIL, password: PASSWORD })).status).toBe(200);
    const wrong = await post(ENDPOINTS.login, { email: EMAIL, password: "b".repeat(10) });
    expect(wrong.status).toBe(401);
    expect(await wrong.json()).toMatchObject({ error: { code: "invalid_credentials" } });
  });

  it("opens a guest session without an email", async () => {
    const tokens = (await (await post(ENDPOINTS.guest, {})).json()) as AuthTokens;
    const session = (await (await me(tokens.accessToken)).json()) as SessionResponse;
    expect(session.account.kind).toBe("guest");
  });

  it("rotates the refresh token and refuses the old one", async () => {
    const first = (await (await post(ENDPOINTS.guest, {})).json()) as AuthTokens;
    const renewed = await post(ENDPOINTS.refresh, { refreshToken: first.refreshToken });
    expect(renewed.status).toBe(200);
    const second = (await renewed.json()) as AuthTokens;
    expect(decodeMockToken("access", second.accessToken)?.sub).toBe(decodeMockToken("access", first.accessToken)?.sub);
    expect((await post(ENDPOINTS.refresh, { refreshToken: first.refreshToken })).status).toBe(401);
  });

  it("revokes the refresh token on logout", async () => {
    const tokens = (await (await post(ENDPOINTS.guest, {})).json()) as AuthTokens;
    expect((await post(ENDPOINTS.logout, { refreshToken: tokens.refreshToken }, tokens.accessToken)).status).toBe(204);
    expect((await post(ENDPOINTS.refresh, { refreshToken: tokens.refreshToken })).status).toBe(401);
  });

  it("refuses an invalid or expired access token", async () => {
    expect((await me("mock.access.nope")).status).toBe(401);
    expect(decodeMockToken("access", "mock.access.e30", Date.now())).toBeNull();
  });
});
