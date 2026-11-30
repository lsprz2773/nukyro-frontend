// @vitest-environment node
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { backendRequest } from "@/lib/server/backend";
import { ENDPOINTS, type SessionDetailResponse } from "@/lib/server/contracts";
import { addMockSession, resetMockBackend } from "@/lib/server/mock-backend";
import { newMockParticipantSecret } from "@/lib/server/mock-identity";
import { createCookieStore } from "@/test/cookies";

import { confirmDecision, continueCase, startCase } from "./actions";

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

describe("decisions and steps of the case (simulated backend)", () => {
  let participant: string;
  let sessionId: string;

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "true");
    vi.stubEnv("SESSION_COOKIE_NAME", "s");
    resetMockBackend();
    participant = newMockParticipantSecret();
    sessionId = addMockSession(
      { secret: participant },
      { state: "in_scenario", submitted: { pretest: true }, nodeKey: "D1" },
    ).id;
    vi.mocked(cookies).mockResolvedValue(createCookieStore({ s_participant: participant }) as never);
  });

  afterEach(() => vi.unstubAllEnvs());

  const detail = () => backendRequest<SessionDetailResponse>(ENDPOINTS.session(sessionId), { participant });

  it("refuses a decision without the reasons the node asks for", async () => {
    expect(await confirmDecision({ sessionId, nodeKey: "D1", optionKey: "d1_min", reasonKeys: [] })).toEqual({
      formError: "Revisa tu elección: elige una opción y, si se pide, al menos una razón.",
    });
  });

  it("records a decision and shows the node the backend chose", async () => {
    await expect(
      confirmDecision({ sessionId, nodeKey: "D1", optionKey: "d1_all", reasonKeys: ["r1_purpose"] }),
    ).rejects.toThrow("NEXT_REDIRECT /case/simulator");
    const session = await detail();
    expect(session.current_node).toMatchObject({ key: "EV_LEAK", type: "event" });
    expect(session.events).toEqual([expect.objectContaining({ title: "Aviso de seguridad" })]);

    // Sending it again changes nothing.
    await expect(
      confirmDecision({ sessionId, nodeKey: "D1", optionKey: "d1_min", reasonKeys: ["r1_harm"] }),
    ).rejects.toThrow("NEXT_REDIRECT /case/simulator");
    expect((await detail()).current_node.key).toBe("EV_LEAK");
  });

  it("continues from an event and reaches the outcome with the last decision", async () => {
    await confirmDecision({ sessionId, nodeKey: "D1", optionKey: "d1_all", reasonKeys: ["r1_purpose"] }).catch(() => undefined);
    await expect(continueCase({ sessionId, nodeKey: "EV_LEAK" })).rejects.toThrow("NEXT_REDIRECT /case/simulator");
    expect((await detail()).current_node.key).toBe("D2");
    await expect(confirmDecision({ sessionId, nodeKey: "D2", optionKey: "d2_auto", reasonKeys: [] })).rejects.toThrow(
      "NEXT_REDIRECT /case/outcome",
    );
    const session = await detail();
    expect(session).toMatchObject({ state: "outcome_reached", current_node: { key: "OUT_FRAGILE", type: "outcome" } });
  });

  it("refuses malformed input without calling the backend", async () => {
    expect(await confirmDecision({ sessionId: "nope", nodeKey: "D1", optionKey: "a", reasonKeys: [] })).toMatchObject({
      formError: expect.any(String),
    });
    expect(await continueCase({ sessionId, nodeKey: "bad key!" })).toMatchObject({ formError: expect.any(String) });
  });
});
