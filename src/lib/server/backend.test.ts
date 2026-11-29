// @vitest-environment node
import { cookies } from "next/headers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createCookieStore } from "@/test/cookies";

import {
  BackendError,
  SESSION_ERRORS,
  authorizedRequest,
  backendRequest,
} from "./backend";
import { ENDPOINTS, type AuthTokens } from "./contracts";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));

const ACCESS = "session_t";
const REFRESH = "session_t_refresh";

function tokens(n: number): AuthTokens {
  return {
    tokenType: "Bearer",
    accessToken: `access-${n}`,
    expiresIn: 900,
    refreshToken: `refresh-${n}`,
    refreshExpiresIn: 604800,
  };
}

function answer(status: number, body?: unknown): Response {
  return body === undefined ? new Response(null, { status }) : Response.json(body, { status });
}

const unauthorized = () => answer(401, { error: { code: "invalid_token", message: "expired" } });

/** Calls to the stubbed `fetch`: path and Authorization header. */
function calls(fetchMock: ReturnType<typeof vi.fn>) {
  return (fetchMock.mock.calls as [string, RequestInit][]).map(([url, init]) => ({
    path: url.replace("https://api.test", ""),
    auth: new Headers(init.headers).get("Authorization"),
  }));
}

describe("backend client", () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let store: ReturnType<typeof createCookieStore>;

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "false");
    vi.stubEnv("BACKEND_URL", "https://api.test/");
    vi.stubEnv("SESSION_COOKIE_NAME", ACCESS);
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    store = createCookieStore({ [ACCESS]: "access-0", [REFRESH]: "refresh-0" });
    vi.mocked(cookies).mockResolvedValue(store as never);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("sends JSON to BACKEND_URL without following redirects", async () => {
    fetchMock.mockResolvedValue(answer(200, tokens(1)));
    const result = await backendRequest<AuthTokens>(ENDPOINTS.login, { method: "POST", body: { email: "a" } });
    expect(result.accessToken).toBe("access-1");
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://api.test/auth/login");
    expect(init).toMatchObject({ method: "POST", body: '{"email":"a"}', redirect: "error", cache: "no-store" });
    expect(new Headers(init.headers).get("Content-Type")).toBe("application/json");
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("adds the access token of the cookie as a Bearer header", async () => {
    fetchMock.mockResolvedValue(answer(200, { ok: true }));
    await authorizedRequest(ENDPOINTS.me, {}, { canRenew: true });
    expect(calls(fetchMock)).toEqual([{ path: "/auth/me", auth: "Bearer access-0" }]);
  });

  it("turns error answers into a BackendError with the contract code", async () => {
    fetchMock.mockResolvedValue(answer(409, { error: { code: "email_taken", message: "taken" } }));
    await expect(backendRequest(ENDPOINTS.register, { method: "POST", body: {} })).rejects.toMatchObject({
      kind: "http",
      status: 409,
      code: "email_taken",
    });
  });

  it("names errors without a contract body by their status", async () => {
    fetchMock.mockResolvedValue(new Response("Bad gateway", { status: 502 }));
    await expect(backendRequest(ENDPOINTS.me)).rejects.toMatchObject({ status: 502, code: "http_502" });
  });

  it("reports a timeout", async () => {
    fetchMock.mockRejectedValue(new DOMException("The operation timed out.", "TimeoutError"));
    const error = await backendRequest(ENDPOINTS.me).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(BackendError);
    expect(error).toMatchObject({ kind: "timeout", status: 0 });
  });

  it("reports an unreachable backend", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    await expect(backendRequest(ENDPOINTS.me)).rejects.toMatchObject({ kind: "network" });
  });

  it("reports a missing BACKEND_URL", async () => {
    vi.stubEnv("BACKEND_URL", "");
    await expect(backendRequest(ENDPOINTS.me)).rejects.toMatchObject({ kind: "config" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers with the simulated backend when MOCK_BACKEND is on", async () => {
    vi.stubEnv("MOCK_BACKEND", "true");
    const result = await backendRequest<AuthTokens>(ENDPOINTS.guest, { method: "POST", body: {} });
    expect(result.tokenType).toBe("Bearer");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("session renewal", () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let store: ReturnType<typeof createCookieStore>;

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "false");
    vi.stubEnv("BACKEND_URL", "https://api.test");
    vi.stubEnv("SESSION_COOKIE_NAME", ACCESS);
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    store = createCookieStore({ [ACCESS]: "access-0", [REFRESH]: "refresh-0" });
    vi.mocked(cookies).mockResolvedValue(store as never);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("renews once on a 401, stores the new tokens and repeats the call", async () => {
    fetchMock
      .mockResolvedValueOnce(unauthorized())
      .mockResolvedValueOnce(answer(200, tokens(1)))
      .mockResolvedValueOnce(answer(200, { ok: true }));
    await expect(authorizedRequest(ENDPOINTS.me, {}, { canRenew: true })).resolves.toEqual({ ok: true });
    expect(calls(fetchMock)).toEqual([
      { path: "/auth/me", auth: "Bearer access-0" },
      { path: "/auth/refresh", auth: null },
      { path: "/auth/me", auth: "Bearer access-1" },
    ]);
    expect(JSON.parse(String(fetchMock.mock.calls[1][1].body))).toEqual({ refreshToken: "refresh-0" });
    expect(store.get(ACCESS)?.value).toBe("access-1");
    expect(store.get(REFRESH)?.value).toBe("refresh-1");
  });

  it("renews before calling when the access cookie already expired", async () => {
    store.jar.delete(ACCESS);
    fetchMock.mockResolvedValueOnce(answer(200, tokens(1))).mockResolvedValueOnce(answer(200, { ok: true }));
    await authorizedRequest(ENDPOINTS.me, {}, { canRenew: true });
    expect(calls(fetchMock).map((call) => call.path)).toEqual(["/auth/refresh", "/auth/me"]);
  });

  it("removes the cookies when the refresh token is refused", async () => {
    fetchMock
      .mockResolvedValueOnce(unauthorized())
      .mockResolvedValueOnce(answer(401, { error: { code: "invalid_refresh_token", message: "no" } }));
    await expect(authorizedRequest(ENDPOINTS.me, {}, { canRenew: true })).rejects.toMatchObject({
      code: SESSION_ERRORS.expired,
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(store.has(ACCESS)).toBe(false);
    expect(store.has(REFRESH)).toBe(false);
  });

  it("does not renew a second time when the renewed token is refused too", async () => {
    fetchMock
      .mockResolvedValueOnce(unauthorized())
      .mockResolvedValueOnce(answer(200, tokens(1)))
      .mockResolvedValueOnce(unauthorized());
    await expect(authorizedRequest(ENDPOINTS.me, {}, { canRenew: true })).rejects.toMatchObject({
      code: SESSION_ERRORS.expired,
    });
    expect(calls(fetchMock).filter((call) => call.path === "/auth/refresh")).toHaveLength(1);
    expect(store.has(ACCESS)).toBe(false);
  });

  it("keeps the session when the backend is down during the renewal", async () => {
    fetchMock.mockResolvedValueOnce(unauthorized()).mockResolvedValueOnce(answer(503));
    await expect(authorizedRequest(ENDPOINTS.me, {}, { canRenew: true })).rejects.toMatchObject({ status: 503 });
    expect(store.has(REFRESH)).toBe(true);
  });

  it("asks a render to go through /api/auth/refresh instead of writing cookies", async () => {
    fetchMock.mockResolvedValueOnce(unauthorized());
    await expect(authorizedRequest(ENDPOINTS.me, {}, { canRenew: false })).rejects.toMatchObject({
      code: SESSION_ERRORS.refreshRequired,
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(store.get(ACCESS)?.value).toBe("access-0");
  });

  it("fails without a session cookie and never calls the backend", async () => {
    store.jar.clear();
    await expect(authorizedRequest(ENDPOINTS.me, {}, { canRenew: true })).rejects.toMatchObject({
      code: SESSION_ERRORS.none,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
