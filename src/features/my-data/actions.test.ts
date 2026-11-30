// @vitest-environment node
import { cookies } from "next/headers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET as downloadRoute } from "@/app/api/my-data/route";
import { backendRequest } from "@/lib/server/backend";
import { ENDPOINTS } from "@/lib/server/contracts";
import { addMockSession, resetMockBackend } from "@/lib/server/mock-backend";
import { issueMockIdToken, newMockParticipantSecret } from "@/lib/server/mock-identity";
import { createCookieStore } from "@/test/cookies";

import { eraseData, opposeStatisticalUse } from "./actions";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT ${path}`);
  }),
}));

describe("Mis datos (simulated backend)", () => {
  let participant: string;
  let store: ReturnType<typeof createCookieStore>;

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "true");
    vi.stubEnv("SESSION_COOKIE_NAME", "s");
    resetMockBackend();
    participant = newMockParticipantSecret();
    addMockSession({ secret: participant });
    store = createCookieStore({ s_participant: participant });
    vi.mocked(cookies).mockResolvedValue(store as never);
  });

  afterEach(() => vi.unstubAllEnvs());

  const sameOrigin = () =>
    new Request("http://localhost:3000/api/my-data", { headers: { host: "localhost:3000", "sec-fetch-site": "same-origin" } });

  it("downloads the participant's data as a JSON file, without the backend's cookie", async () => {
    const response = await downloadRoute(sameOrigin());
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Disposition")).toBe('attachment; filename="nukyro-data.json"');
    expect(response.headers.get("Set-Cookie")).toBeNull();
    const data = await response.json();
    expect(data.sessions).toHaveLength(1);
    expect(data.exclude_from_stats).toBe(false);
  });

  it("refuses the download to another site and explains an account or a missing participant", async () => {
    const foreign = new Request("http://localhost:3000/api/my-data", {
      headers: { host: "localhost:3000", origin: "https://otro.example" },
    });
    expect((await downloadRoute(foreign)).status).toBe(403);
    vi.mocked(cookies).mockResolvedValue(createCookieStore({ s_participant: "forgotten" }) as never);
    expect((await downloadRoute(sameOrigin())).status).toBe(401);
  });

  it("records the opposition to the statistics", async () => {
    expect(await opposeStatisticalUse()).toEqual({ ok: true });
    const data = await backendRequest<{ exclude_from_stats: boolean }>(ENDPOINTS.myData, { participant });
    expect(data.exclude_from_stats).toBe(true);
  });

  it("erases the data, removes the cookie and goes to the welcome view with a notice", async () => {
    await expect(eraseData()).rejects.toThrow("NEXT_REDIRECT /?notice=data-erased");
    expect(store.has("s_participant")).toBe(false);
    await expect(backendRequest(ENDPOINTS.sessions, { participant })).rejects.toMatchObject({ status: 401 });
  });

  it("tells an account that the erasure is asked to the controller", async () => {
    const token = issueMockIdToken({ sub: "sub-ana", email: "ana@correo.com", nickname: "Ana" });
    await backendRequest(ENDPOINTS.accountLogin, { method: "POST", body: {}, token });
    vi.mocked(cookies).mockResolvedValue(createCookieStore({ s: token }) as never);
    expect(await eraseData()).toEqual({ ok: false, error: "account" });
    expect(await opposeStatisticalUse()).toEqual({ ok: false, error: "session_expired" });
  });

  it("reports a backend that does not answer", async () => {
    vi.stubEnv("MOCK_BACKEND", "false");
    vi.stubEnv("BACKEND_URL", "");
    expect(await opposeStatisticalUse()).toEqual({ ok: false, error: "unavailable" });
    expect(await eraseData()).toEqual({ ok: false, error: "unavailable" });
  });
});
