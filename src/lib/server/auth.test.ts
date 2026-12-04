// @vitest-environment node
import { cookies } from "next/headers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createCookieStore } from "@/test/cookies";

import { getSessionSummary, journeyOf } from "./auth";
import { backendCall, backendRequest } from "./backend";
import { ENDPOINTS, type SessionResponse } from "./contracts";
import { MOCK_DOCUMENT_VERSION, addMockSession, resetMockBackend } from "./mock-backend";
import { issueMockIdToken, newMockParticipantSecret } from "./mock-identity";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));

const ACCEPTANCE = {
  age_confirmed: true,
  privacy_notice_version: MOCK_DOCUMENT_VERSION,
  terms_version: MOCK_DOCUMENT_VERSION,
};

function session(state: string): SessionResponse {
  return {
    id: "00000000-0000-4000-8000-000000000001",
    scenario: { key: "DEMO-BECAS", title: "Becas", version_number: 1, introduction: "…" },
    started_at: "2026-11-29T12:00:00Z",
    is_first_session: true,
    state,
    phases: [],
    current_node: { key: "N1", type: "intro", title: "Inicio", body: "…" },
  };
}

describe("session summary", () => {
  let store: ReturnType<typeof createCookieStore>;

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "true");
    vi.stubEnv("SESSION_COOKIE_NAME", "s");
    resetMockBackend();
    store = createCookieStore();
    vi.mocked(cookies).mockResolvedValue(store as never);
  });

  afterEach(() => vi.unstubAllEnvs());

  it("derives the journey from the newest session", () => {
    expect(journeyOf({ sessions: [] })).toBe("not-started");
    // `GET /sessions` lists them oldest first.
    expect(journeyOf({ sessions: [session("completed"), session("in_scenario")] })).toBe("in-progress");
    expect(journeyOf({ sessions: [session("completed")] })).toBe("finished");
  });

  it("is anonymous without cookies", async () => {
    expect(await getSessionSummary({ canWriteCookies: true })).toEqual({ status: "anonymous" });
  });

  it("describes a participant without an account and its journey", async () => {
    const secret = newMockParticipantSecret();
    addMockSession({ secret }, { state: "outcome_reached" });
    store.set("s_participant", secret);
    expect(await getSessionSummary({ canWriteCookies: true })).toEqual({
      status: "participant",
      journey: "in-progress",
    });
  });

  it("drops a participant cookie the backend no longer knows", async () => {
    store.set("s_participant", "forgotten");
    expect(await getSessionSummary({ canWriteCookies: true })).toEqual({ status: "anonymous" });
    expect(store.has("s_participant")).toBe(false);
  });

  it("keeps the cookies during a render, which cannot write them", async () => {
    store.set("s_participant", "forgotten");
    expect(await getSessionSummary({ canWriteCookies: false })).toEqual({ status: "anonymous" });
    expect(store.has("s_participant")).toBe(true);
  });

  it("describes an account before and after it accepts the documents", async () => {
    const token = issueMockIdToken({ sub: "sub-ana", email: "ana@correo.com", nickname: "Ana" });
    await backendRequest(ENDPOINTS.accountLogin, { method: "POST", body: {}, token });
    store.set("s", token);
    expect(await getSessionSummary({ canWriteCookies: true })).toEqual({
      status: "user",
      email: "ana@correo.com",
      nickname: "Ana",
      hasParticipant: false,
      journey: "not-started",
    });
    // The 409 of the sessions of an account without a participant must not end its session.
    expect(store.has("s")).toBe(true);

    await backendCall(ENDPOINTS.participants, { method: "POST", body: ACCEPTANCE, token });
    expect(await getSessionSummary({ canWriteCookies: true })).toMatchObject({ hasParticipant: true });
  });

  it("drops an identity token the backend refuses", async () => {
    store.set("s", "expired-token");
    expect(await getSessionSummary({ canWriteCookies: true })).toEqual({ status: "anonymous" });
    expect(store.has("s")).toBe(false);
  });

  it("reports a backend that cannot be asked", async () => {
    vi.stubEnv("MOCK_BACKEND", "false");
    vi.stubEnv("BACKEND_URL", "");
    store.set("s_participant", "secret");
    expect(await getSessionSummary({ canWriteCookies: true })).toEqual({ status: "error" });
    expect(store.has("s_participant")).toBe(true);
  });
});
