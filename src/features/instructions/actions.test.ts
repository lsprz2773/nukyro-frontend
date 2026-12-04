// @vitest-environment node
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { backendRequest } from "@/lib/server/backend";
import { ENDPOINTS, type SessionsResponse } from "@/lib/server/contracts";
import { addMockSession, resetMockBackend } from "@/lib/server/mock-backend";
import { issueMockIdToken } from "@/lib/server/mock-identity";
import { createCookieStore } from "@/test/cookies";

import { startJourney } from "./actions";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT ${path}`);
  }),
}));

const ALL = { age: true, privacy: true, terms: true };

describe("startJourney (simulated backend)", () => {
  let store: ReturnType<typeof createCookieStore>;

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "true");
    vi.stubEnv("SESSION_COOKIE_NAME", "s");
    resetMockBackend();
    store = createCookieStore();
    vi.mocked(cookies).mockResolvedValue(store as never);
  });

  afterEach(() => vi.unstubAllEnvs());

  async function sessionsOf(credentials: { participant?: string; token?: string }) {
    return backendRequest<SessionsResponse>(ENDPOINTS.sessions, credentials);
  }

  it("refuses to start without the three boxes", async () => {
    expect(await startJourney({ acceptance: { ...ALL, terms: false } })).toEqual({
      needsAcceptance: true,
      formError: "Marca las tres casillas para continuar.",
    });
    expect(redirect).not.toHaveBeenCalled();
  });

  it("creates the participant without an account, keeps its cookie and starts the first session", async () => {
    await expect(startJourney({ acceptance: ALL })).rejects.toThrow("NEXT_REDIRECT /pretest");
    const participant = store.get("s_participant")?.value;
    expect(participant).toEqual(expect.any(String));
    const { sessions } = await sessionsOf({ participant });
    expect(sessions).toHaveLength(1);
    expect(sessions[0]).toMatchObject({ state: "started", is_first_session: true, scenario: { key: "DEMO-BECAS" } });
  });

  it("asks for the boxes when nobody accepted the documents in this browser", async () => {
    expect(await startJourney({})).toEqual({
      needsAcceptance: true,
      formError: "Marca las tres casillas para continuar.",
    });
  });

  it("resumes a session whose pretest is pending instead of starting a twin", async () => {
    await startJourney({ acceptance: ALL }).catch(() => undefined);
    await expect(startJourney({})).rejects.toThrow("NEXT_REDIRECT /pretest");
    const { sessions } = await sessionsOf({ participant: store.get("s_participant")?.value });
    expect(sessions).toHaveLength(1);
  });

  it("starts another session when asked, keeping the previous one", async () => {
    await startJourney({ acceptance: ALL }).catch(() => undefined);
    const participant = store.get("s_participant")!.value;
    await expect(startJourney({ forceNew: true })).rejects.toThrow("NEXT_REDIRECT /pretest");
    const { sessions } = await sessionsOf({ participant });
    expect(sessions).toHaveLength(2);
    expect(sessions[1].is_first_session).toBe(false);
  });

  it("starts a new session after a finished one", async () => {
    await startJourney({ acceptance: ALL }).catch(() => undefined);
    const participant = store.get("s_participant")!.value;
    addMockSession({ secret: participant }, { state: "completed" });
    await startJourney({}).catch(() => undefined);
    expect((await sessionsOf({ participant })).sessions).toHaveLength(3);
  });

  it("accepts the documents for an account, without a participant cookie", async () => {
    const token = issueMockIdToken({ sub: "sub-ana", email: "ana@correo.com", nickname: "Ana" });
    await backendRequest(ENDPOINTS.accountLogin, { method: "POST", body: {}, token });
    store.set("s", token);
    expect(await startJourney({})).toMatchObject({ needsAcceptance: true });
    await expect(startJourney({ acceptance: ALL })).rejects.toThrow("NEXT_REDIRECT /pretest");
    expect(store.has("s_participant")).toBe(false);
    expect((await sessionsOf({ token })).sessions).toHaveLength(1);
  });

  it("requires a published selection and preserves the earlier pilot session", async () => {
    await expect(startJourney({ acceptance: ALL })).rejects.toThrow("NEXT_REDIRECT /pretest");
    vi.stubEnv("MOCK_MULTIPLE_SCENARIOS", "true");
    expect(await startJourney()).toMatchObject({ formError: expect.stringContaining("Elige un caso") });
    expect(await startJourney({ scenarioKey: "DEMO-RETIRADO" })).toMatchObject({
      formError: expect.stringContaining("Elige un caso"),
    });

    const scenarioKey = "DEMO-PORTAL-ACCESIBLE";
    await expect(startJourney({ scenarioKey })).rejects.toThrow("NEXT_REDIRECT /pretest");
    await expect(startJourney({ scenarioKey })).rejects.toThrow("NEXT_REDIRECT /pretest");
    const participant = store.get("s_participant")?.value;
    const { sessions } = await sessionsOf({ participant });
    expect(sessions.map((session) => session.scenario.key)).toEqual(["DEMO-BECAS", scenarioKey]);
  });

  it("reports a backend that does not answer", async () => {
    vi.stubEnv("MOCK_BACKEND", "false");
    vi.stubEnv("BACKEND_URL", "");
    expect(await startJourney({ acceptance: ALL })).toEqual({
      formError: "No pudimos conectar con el servidor. Inténtalo de nuevo en unos minutos.",
    });
  });
});
