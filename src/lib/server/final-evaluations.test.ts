// @vitest-environment node
import { cookies } from "next/headers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createCookieStore } from "@/test/cookies";

import { finalEvaluationStatuses, loadFinalEvaluation } from "./final-evaluations";
import { addMockSession, resetMockBackend, type MockSession } from "./mock-backend";
import { newMockParticipantSecret } from "./mock-identity";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT ${path}`);
  }),
}));

describe("final evaluations in order (simulated backend)", () => {
  let participant: string;

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "true");
    vi.stubEnv("SESSION_COOKIE_NAME", "s");
    resetMockBackend();
    participant = newMockParticipantSecret();
    vi.mocked(cookies).mockResolvedValue(createCookieStore({ s_participant: participant }) as never);
  });

  afterEach(() => vi.unstubAllEnvs());

  const session = (overrides: Partial<MockSession>) =>
    addMockSession({ secret: participant }, { submitted: { pretest: true }, nodeKey: "OUT_SOLID", ...overrides });

  it("starts from the instructions without a session", async () => {
    await expect(loadFinalEvaluation("posttest")).rejects.toThrow("NEXT_REDIRECT /instructions");
  });

  it("waits for the outcome", async () => {
    session({ state: "in_scenario", nodeKey: "D1" });
    await expect(loadFinalEvaluation("posttest")).rejects.toThrow("NEXT_REDIRECT /case/simulator");
  });

  it("opens the postest after the outcome, with the saved answers", async () => {
    session({ state: "outcome_reached", answers: { posttest: { post1: "c" } } });
    const data = await loadFinalEvaluation("posttest");
    expect(data.kind).toBe("posttest");
    expect(data.answers[0]).toBe("C");
  });

  it("sends back to the previous evaluation before its turn", async () => {
    session({ state: "outcome_reached" });
    await expect(loadFinalEvaluation("transfer")).rejects.toThrow("NEXT_REDIRECT /posttest");
    await expect(loadFinalEvaluation("causal")).rejects.toThrow("NEXT_REDIRECT /transfer");
  });

  it("moves on once an evaluation is sent", async () => {
    session({ state: "outcome_reached", submitted: { pretest: true, posttest: true } });
    await expect(loadFinalEvaluation("posttest")).rejects.toThrow("NEXT_REDIRECT /transfer");
    expect((await loadFinalEvaluation("transfer")).kind).toBe("transfer");
  });
});

describe("status of the final evaluations (simulated backend)", () => {
  let participant: string;

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "true");
    vi.stubEnv("SESSION_COOKIE_NAME", "s");
    resetMockBackend();
    participant = newMockParticipantSecret();
    vi.mocked(cookies).mockResolvedValue(createCookieStore({ s_participant: participant }) as never);
  });

  afterEach(() => vi.unstubAllEnvs());

  it("lists them in order, the ones not in their turn yet as not sent", async () => {
    const { id } = addMockSession(
      { secret: participant },
      { state: "outcome_reached", nodeKey: "OUT_SOLID", submitted: { pretest: true, posttest: true } },
    );
    expect(await finalEvaluationStatuses(id)).toEqual([
      { kind: "posttest", submitted: true },
      { kind: "transfer", submitted: false },
      { kind: "causal", submitted: false },
    ]);
  });
});
