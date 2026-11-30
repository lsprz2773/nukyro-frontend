// @vitest-environment node
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { backendRequest } from "@/lib/server/backend";
import { ENDPOINTS, type SessionDetailResponse } from "@/lib/server/contracts";
import { addMockSession, resetMockBackend } from "@/lib/server/mock-backend";
import { newMockParticipantSecret } from "@/lib/server/mock-identity";
import { createCookieStore } from "@/test/cookies";

import { startCase } from "./actions";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT ${path}`);
  }),
}));

describe("startCase (simulated backend)", () => {
  let participant: string;

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "true");
    vi.stubEnv("SESSION_COOKIE_NAME", "s");
    resetMockBackend();
    participant = newMockParticipantSecret();
    vi.mocked(cookies).mockResolvedValue(createCookieStore({ s_participant: participant }) as never);
  });

  afterEach(() => vi.unstubAllEnvs());

  const detail = (sessionId: string) =>
    backendRequest<SessionDetailResponse>(ENDPOINTS.session(sessionId), { participant });

  it("leaves the intro node and goes to the simulator", async () => {
    const { id } = addMockSession({ secret: participant }, { state: "in_scenario", submitted: { pretest: true } });
    await expect(startCase({ sessionId: id, nodeKey: "intro" })).rejects.toThrow("NEXT_REDIRECT /case/simulator");
    const session = await detail(id);
    expect(session.current_node.type).toBe("decision");
    expect(session.options.length).toBeGreaterThan(0);
  });

  it("goes to the simulator when the case already started", async () => {
    const { id } = addMockSession(
      { secret: participant },
      { state: "in_scenario", submitted: { pretest: true }, nodeKey: "D1" },
    );
    await expect(startCase({ sessionId: id, nodeKey: "intro" })).rejects.toThrow("NEXT_REDIRECT /case/simulator");
  });

  it("asks for the pretest first", async () => {
    const { id } = addMockSession({ secret: participant });
    expect(await startCase({ sessionId: id, nodeKey: "intro" })).toEqual({
      formError: "Primero envía la evaluación inicial.",
    });
    expect(redirect).not.toHaveBeenCalledWith("/case/simulator");
  });

  it("refuses a malformed session", async () => {
    expect(await startCase({ sessionId: "nope", nodeKey: "intro" })).toMatchObject({ formError: expect.any(String) });
  });
});
