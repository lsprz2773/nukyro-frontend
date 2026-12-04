// @vitest-environment node
import { cookies } from "next/headers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { backendRequest } from "@/lib/server/backend";
import { ENDPOINTS, type AssessmentResponse } from "@/lib/server/contracts";
import { addMockSession, resetMockBackend } from "@/lib/server/mock-backend";
import { newMockParticipantSecret } from "@/lib/server/mock-identity";
import { MOCK_QUESTION_SETS } from "@/lib/server/mock-scenario";
import { createCookieStore } from "@/test/cookies";

import { saveAnswer, submitAssessment } from "./actions";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));

describe("evaluation Server Actions (simulated backend)", () => {
  let participant: string;
  let sessionId: string;

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "true");
    vi.stubEnv("SESSION_COOKIE_NAME", "s");
    resetMockBackend();
    participant = newMockParticipantSecret();
    sessionId = addMockSession({ secret: participant }).id;
    vi.mocked(cookies).mockResolvedValue(createCookieStore({ s_participant: participant }) as never);
  });

  afterEach(() => vi.unstubAllEnvs());

  const pretest = () =>
    backendRequest<AssessmentResponse>(ENDPOINTS.assessment(sessionId, "pretest"), { participant });

  it("saves an answer as soon as it is chosen", async () => {
    expect(await saveAnswer({ sessionId, kind: "pretest", questionKey: "pre1", optionKey: "a" })).toEqual({ ok: true });
    expect((await pretest()).questions[0].selected_option_key).toBe("a");
  });

  it("refuses an option of another question and malformed targets", async () => {
    expect(await saveAnswer({ sessionId, kind: "pretest", questionKey: "pre1", optionKey: "z" })).toEqual({
      ok: false,
      error: "not_available",
    });
    expect(await saveAnswer({ sessionId: "nope", kind: "pretest", questionKey: "pre1", optionKey: "a" })).toEqual({
      ok: false,
      error: "not_available",
    });
    expect(
      await saveAnswer({ sessionId, kind: "exam" as never, questionKey: "pre1", optionKey: "a" }),
    ).toMatchObject({ ok: false });
  });

  it("does not open a final evaluation before the outcome", async () => {
    expect(await saveAnswer({ sessionId, kind: "posttest", questionKey: "post1", optionKey: "a" })).toEqual({
      ok: false,
      error: "not_available",
    });
  });

  it("sends only a complete evaluation, once", async () => {
    expect(await submitAssessment({ sessionId, kind: "pretest" })).toEqual({ ok: false, error: "incomplete" });
    for (const question of MOCK_QUESTION_SETS.pretest) {
      await saveAnswer({ sessionId, kind: "pretest", questionKey: question.key, optionKey: "a" });
    }
    expect(await submitAssessment({ sessionId, kind: "pretest" })).toEqual({ ok: true });
    expect((await pretest()).submitted).toBe(true);
    expect(await submitAssessment({ sessionId, kind: "pretest" })).toEqual({ ok: true });
    // Sent: it cannot change any more.
    expect(await saveAnswer({ sessionId, kind: "pretest", questionKey: "pre1", optionKey: "b" })).toMatchObject({
      ok: false,
    });
  });

  it("reports an expired session and a backend that does not answer", async () => {
    vi.mocked(cookies).mockResolvedValue(createCookieStore({ s_participant: "forgotten" }) as never);
    expect(await submitAssessment({ sessionId, kind: "pretest" })).toEqual({ ok: false, error: "session_expired" });
    vi.stubEnv("MOCK_BACKEND", "false");
    vi.stubEnv("BACKEND_URL", "");
    expect(await submitAssessment({ sessionId, kind: "pretest" })).toEqual({ ok: false, error: "unavailable" });
  });
});
