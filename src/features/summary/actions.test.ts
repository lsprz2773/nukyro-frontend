// @vitest-environment node
import { cookies } from "next/headers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { backendRequest } from "@/lib/server/backend";
import { ENDPOINTS, type SurveyResponse } from "@/lib/server/contracts";
import { addMockSession, resetMockBackend, type MockSession } from "@/lib/server/mock-backend";
import { newMockParticipantSecret } from "@/lib/server/mock-identity";
import { SURVEY_SKIPPED_COOKIE, isSurveySkipped } from "@/lib/server/survey";
import { createCookieStore } from "@/test/cookies";

import { answerSurvey, skipSurvey } from "./actions";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));

describe("survey Server Actions (simulated backend)", () => {
  let participant: string;
  let store: ReturnType<typeof createCookieStore>;

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "true");
    vi.stubEnv("SESSION_COOKIE_NAME", "s");
    resetMockBackend();
    participant = newMockParticipantSecret();
    store = createCookieStore({ s_participant: participant });
    vi.mocked(cookies).mockResolvedValue(store as never);
  });

  afterEach(() => vi.unstubAllEnvs());

  const session = (overrides: Partial<MockSession> = {}) =>
    addMockSession({ secret: participant }, { state: "completed", nodeKey: "OUT_SOLID", ...overrides });
  const survey = (id: string) => backendRequest<SurveyResponse>(ENDPOINTS.survey(id), { participant });

  it("sends the answers of the current session once", async () => {
    const { id } = session();
    expect(await answerSurvey({ sessionId: id, answers: { usefulness: 4, clarity: 5 } })).toEqual({ ok: true });
    expect((await survey(id)).available).toBe(false);
    expect(await answerSurvey({ sessionId: id, answers: { usefulness: 4 } })).toEqual({
      ok: false,
      error: "not_available",
    });
  });

  it("checks the answers again before calling the backend", async () => {
    const { id } = session();
    for (const answers of [{}, { clarity: 3 }, { usefulness: 0 }, { usefulness: 6 }, { usefulness: 3.5 }, { usefulness: 3, other: 2 }]) {
      expect(await answerSurvey({ sessionId: id, answers })).toEqual({ ok: false, error: "invalid" });
    }
    expect(await answerSurvey({ sessionId: id, answers: null as never })).toEqual({ ok: false, error: "invalid" });
    // Nothing reached the backend.
    expect((await survey(id)).available).toBe(true);
  });

  it("refuses a session that is not the current one or not completed", async () => {
    const older = session();
    session({ state: "outcome_reached" });
    expect(await answerSurvey({ sessionId: older.id, answers: { usefulness: 4 } })).toEqual({
      ok: false,
      error: "not_available",
    });
    expect(await answerSurvey({ sessionId: "nope", answers: { usefulness: 4 } })).toEqual({
      ok: false,
      error: "not_available",
    });
  });

  it("answers 409 while the final evaluations are pending", async () => {
    const { id } = session({ state: "outcome_reached" });
    expect(await answerSurvey({ sessionId: id, answers: { usefulness: 4 } })).toEqual({
      ok: false,
      error: "not_available",
    });
  });

  it("reports an expired session and a backend that does not answer", async () => {
    const { id } = session();
    vi.mocked(cookies).mockResolvedValue(createCookieStore({ s_participant: "forgotten" }) as never);
    expect(await answerSurvey({ sessionId: id, answers: { usefulness: 4 } })).toEqual({
      ok: false,
      error: "session_expired",
    });
    vi.mocked(cookies).mockResolvedValue(store as never);
    vi.stubEnv("MOCK_BACKEND", "false");
    vi.stubEnv("BACKEND_URL", "");
    expect(await answerSurvey({ sessionId: id, answers: { usefulness: 4 } })).toEqual({
      ok: false,
      error: "unavailable",
    });
  });

  it("remembers a skipped survey in an httpOnly cookie, without telling the backend", async () => {
    const { id } = session();
    expect(await isSurveySkipped(id)).toBe(false);
    expect(await skipSurvey({ sessionId: id })).toEqual({ ok: true });
    const cookie = store.jar.get(SURVEY_SKIPPED_COOKIE);
    expect(cookie?.value).toBe(id);
    expect(cookie?.options).toMatchObject({ httpOnly: true, sameSite: "lax", path: "/" });
    expect(await isSurveySkipped(id)).toBe(true);
    expect(await isSurveySkipped(session().id)).toBe(false);
    expect((await survey(id)).available).toBe(true);
    expect(await skipSurvey({ sessionId: "nope" })).toEqual({ ok: false, error: "not_available" });
  });
});
