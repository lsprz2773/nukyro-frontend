// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BackendError, backendCall, backendRequest, participantCookieOf } from "./backend";
import { ENDPOINTS } from "./contracts";

function answer(status: number, body?: unknown, setCookie?: string): Response {
  const headers = new Headers();
  if (setCookie) headers.append("Set-Cookie", setCookie);
  return body === undefined
    ? new Response(null, { status, headers })
    : Response.json(body, { status, headers });
}

describe("backend client", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "false");
    vi.stubEnv("BACKEND_URL", "https://api.test/");
    vi.stubEnv("NUKYRO_ORIGIN", "https://app.test");
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  function sent() {
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    return { url, init, headers: new Headers(init.headers) };
  }

  it("reads with GET under /api/v1, without CSRF headers and without following redirects", async () => {
    fetchMock.mockResolvedValue(answer(200, { status: "ok" }));
    expect(await backendRequest(ENDPOINTS.health)).toEqual({ status: "ok" });
    const { url, init, headers } = sent();
    expect(url).toBe("https://api.test/api/v1/health");
    expect(init).toMatchObject({ method: "GET", redirect: "error", cache: "no-store" });
    expect(headers.get("Origin")).toBeNull();
    expect(headers.get("X-Nukyro-Request")).toBeNull();
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("adds Origin and X-Nukyro-Request to every write, as the backend's CSRF check wants", async () => {
    fetchMock.mockResolvedValue(answer(201, { status: "created" }));
    await backendRequest(ENDPOINTS.participants, { method: "POST", body: { age_confirmed: true } });
    const { init, headers } = sent();
    expect(init.body).toBe(JSON.stringify({ age_confirmed: true }));
    expect(headers.get("Content-Type")).toBe("application/json");
    expect(headers.get("Origin")).toBe("https://app.test");
    expect(headers.get("X-Nukyro-Request")).toBe("1");
  });

  it("sends the identity token as Bearer and the participant secret as the backend's cookie", async () => {
    fetchMock.mockResolvedValue(answer(200, { sessions: [] }));
    await backendRequest(ENDPOINTS.sessions, { token: "id-1", participant: "secret-1" });
    const { headers } = sent();
    expect(headers.get("Authorization")).toBe("Bearer id-1");
    expect(headers.get("Cookie")).toBe("__Host-nukyro_participant=secret-1");
  });

  it("reports what the backend did with its participant cookie", async () => {
    fetchMock.mockResolvedValue(
      answer(201, { status: "created" }, "__Host-nukyro_participant=new-secret; Max-Age=2592000; Path=/; Secure; HttpOnly"),
    );
    expect(await backendCall(ENDPOINTS.participants, { method: "POST", body: {} })).toEqual({
      data: { status: "created" },
      participant: "new-secret",
    });
  });

  it("reads a removed participant cookie as null and an untouched one as undefined", () => {
    expect(participantCookieOf(answer(200, {}, '__Host-nukyro_participant=""; Max-Age=0; Path=/'))).toBeNull();
    expect(
      participantCookieOf(answer(200, {}, "__Host-nukyro_participant=x; expires=Thu, 01 Jan 1970 00:00:00 GMT")),
    ).toBeNull();
    expect(participantCookieOf(answer(200, {}, "other=1; Path=/"))).toBeUndefined();
    expect(participantCookieOf(answer(200, {}))).toBeUndefined();
  });

  it("turns error answers into a BackendError with the contract code", async () => {
    fetchMock.mockResolvedValue(answer(409, { error: { code: "documents_required", message: "x" } }));
    await expect(backendRequest(ENDPOINTS.sessions)).rejects.toMatchObject({
      kind: "http",
      status: 409,
      code: "documents_required",
    });
  });

  it("names errors without a contract body by their status", async () => {
    fetchMock.mockResolvedValue(new Response("Bad gateway", { status: 502 }));
    await expect(backendRequest(ENDPOINTS.entry)).rejects.toMatchObject({ status: 502, code: "http_502" });
  });

  it("reports a timeout", async () => {
    fetchMock.mockRejectedValue(new DOMException("The operation timed out.", "TimeoutError"));
    const error = await backendRequest(ENDPOINTS.entry).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(BackendError);
    expect(error).toMatchObject({ kind: "timeout", status: 0 });
  });

  it("reports an unreachable backend", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    await expect(backendRequest(ENDPOINTS.entry)).rejects.toMatchObject({ kind: "network" });
  });

  it("reports a missing BACKEND_URL or NUKYRO_ORIGIN", async () => {
    vi.stubEnv("BACKEND_URL", "");
    await expect(backendRequest(ENDPOINTS.entry)).rejects.toMatchObject({ kind: "config", code: "backend_url_missing" });
    vi.stubEnv("BACKEND_URL", "https://api.test");
    vi.stubEnv("NUKYRO_ORIGIN", "");
    await expect(backendRequest(ENDPOINTS.entry)).rejects.toMatchObject({ kind: "config", code: "origin_missing" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers with the simulated backend when MOCK_BACKEND is on", async () => {
    vi.stubEnv("MOCK_BACKEND", "true");
    const entry = await backendRequest<{ scenarios: unknown[] }>(ENDPOINTS.entry);
    expect(entry.scenarios.length).toBeGreaterThan(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
