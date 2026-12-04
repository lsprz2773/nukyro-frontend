// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";

import { participantCookieOf } from "./backend";
import { BACKEND_PARTICIPANT_COOKIE, ENDPOINTS } from "./contracts";
import { MOCK_DOCUMENT_VERSION, addMockSession, mockBackend, resetMockBackend, type MockSession } from "./mock-backend";
import { issueMockIdToken, newMockParticipantSecret } from "./mock-identity";

const ACCEPTANCE = {
  age_confirmed: true,
  privacy_notice_version: MOCK_DOCUMENT_VERSION,
  terms_version: MOCK_DOCUMENT_VERSION,
};

/** A request as ./backend.ts builds it (writes carry the CSRF header). */
function request(path: string, init: { method?: string; body?: unknown; token?: string; participant?: string } = {}) {
  const method = init.method ?? "GET";
  const headers = new Headers();
  if (method !== "GET") headers.set("X-Nukyro-Request", "1");
  if (init.token) headers.set("Authorization", `Bearer ${init.token}`);
  if (init.participant) headers.set("Cookie", `${BACKEND_PARTICIPANT_COOKIE}=${init.participant}`);
  return mockBackend(path, {
    method,
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
}

const token = () => issueMockIdToken({ sub: "sub-ana", email: "ana@correo.com", nickname: "Ana" });

describe("simulated backend", () => {
  beforeEach(() => resetMockBackend());

  it("refuses a write without the CSRF header", async () => {
    const response = await mockBackend(ENDPOINTS.participants, { method: "POST", body: "{}" });
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ error: { code: "forbidden", message: "Solicitud no válida" } });
  });

  it("publishes the documents and scenarios of the entry", async () => {
    const entry = await (await request(ENDPOINTS.entry)).json();
    expect(entry.documents.map((document: { type: string }) => document.type)).toEqual(["privacy_notice", "terms"]);
    expect(entry.scenarios[0].key).toBe("DEMO-BECAS");
  });

  it("creates a participant with the three acceptances and gives it the cookie", async () => {
    const response = await request(ENDPOINTS.participants, { method: "POST", body: ACCEPTANCE });
    expect(response.status).toBe(201);
    const secret = participantCookieOf(response);
    expect(secret).toEqual(expect.any(String));

    const again = await request(ENDPOINTS.participants, { method: "POST", body: ACCEPTANCE, participant: secret! });
    expect(again.status).toBe(200);
    expect(await again.json()).toEqual({ status: "existing" });

    const sessions = await request(ENDPOINTS.sessions, { participant: secret! });
    expect(await sessions.json()).toEqual({ sessions: [] });
  });

  it("refuses acceptances without the age box or with another version", async () => {
    for (const body of [
      { ...ACCEPTANCE, age_confirmed: false },
      { ...ACCEPTANCE, terms_version: "OLD" },
    ]) {
      expect((await request(ENDPOINTS.participants, { method: "POST", body })).status).toBe(422);
    }
    const extra = await request(ENDPOINTS.participants, { method: "POST", body: { ...ACCEPTANCE, more: 1 } });
    expect(await extra.json()).toMatchObject({ error: { code: "validation_error" } });
  });

  it("answers 401 to the sessions of a browser without a participant", async () => {
    expect((await request(ENDPOINTS.sessions)).status).toBe(401);
    expect((await request(ENDPOINTS.sessions, { participant: "unknown" })).status).toBe(401);
  });

  it("accepts the participant secrets the e2e tests make", async () => {
    expect((await request(ENDPOINTS.sessions, { participant: newMockParticipantSecret() })).status).toBe(200);
  });

  it("opens an account, links the browser's progress and removes its cookie", async () => {
    const created = await request(ENDPOINTS.participants, { method: "POST", body: ACCEPTANCE });
    const secret = participantCookieOf(created)!;
    const login = await request(ENDPOINTS.accountLogin, { method: "POST", body: {}, token: token(), participant: secret });
    expect(await login.json()).toEqual({ nickname: "Ana", has_participant: true, linked: true });
    expect(participantCookieOf(login)).toBeNull();

    const account = await request(ENDPOINTS.account, { token: token() });
    expect(await account.json()).toEqual({
      email: "ana@correo.com",
      nickname: "Ana",
      newsletter_opt_in: false,
      surveys_opt_in: false,
    });
    expect((await request(ENDPOINTS.sessions, { participant: secret })).status).toBe(401);
    expect((await request(ENDPOINTS.sessions, { token: token() })).status).toBe(200);
  });

  it("asks a new account for the three acceptances before its sessions", async () => {
    const login = await request(ENDPOINTS.accountLogin, { method: "POST", body: {}, token: token() });
    expect(await login.json()).toEqual({ nickname: "Ana", has_participant: false, linked: false });
    const sessions = await request(ENDPOINTS.sessions, { token: token() });
    expect(sessions.status).toBe(409);
    expect(await sessions.json()).toMatchObject({ error: { code: "documents_required" } });
    const accepted = await request(ENDPOINTS.participants, { method: "POST", body: ACCEPTANCE, token: token() });
    expect(accepted.status).toBe(201);
    expect(participantCookieOf(accepted)).toBeUndefined();
    expect((await request(ENDPOINTS.sessions, { token: token() })).status).toBe(200);
  });

  it("never falls back to the cookie when the token is not valid", async () => {
    const secret = newMockParticipantSecret();
    const response = await request(ENDPOINTS.sessions, { token: "not-valid", participant: secret });
    expect(response.status).toBe(401);
    expect((await request(ENDPOINTS.account, { token: "not-valid" })).status).toBe(401);
  });
});

describe("usefulness survey of the simulated backend", () => {
  let participant: string;

  beforeEach(() => {
    resetMockBackend();
    participant = newMockParticipantSecret();
  });

  const session = (overrides: Partial<MockSession> = {}) =>
    addMockSession({ secret: participant }, { state: "completed", nodeKey: "OUT_SOLID", ...overrides });
  const getSurvey = (id: string) => request(ENDPOINTS.survey(id), { participant });
  const postSurvey = (id: string, body: unknown) =>
    request(ENDPOINTS.survey(id), { method: "POST", body, participant });

  it("offers the six scales of the backend once the session is completed", async () => {
    const response = await getSurvey(session().id);
    expect(response.status).toBe(200);
    const survey = await response.json();
    expect(survey).toMatchObject({ available: true, can_skip: true, notice_url: "/api/v1/entry" });
    expect(survey.note).toMatch(/^Esta encuesta es voluntaria/);
    expect(survey.questions.map((question: { key: string }) => question.key)).toEqual([
      "usefulness",
      "clarity",
      "decision_impact",
      "causal_understanding",
      "summary_usefulness",
      "would_repeat",
    ]);
    expect(survey.questions[0]).toEqual({
      key: "usefulness",
      prompt: "¿Qué tan útil te pareció la simulación?",
      required: true,
      min: 1,
      max: 5,
    });
    expect(survey.questions.slice(1).every((question: { required: boolean }) => !question.required)).toBe(true);
  });

  it("does not offer it before the session is completed", async () => {
    const { id } = session({ state: "outcome_reached" });
    expect(await (await getSurvey(id)).json()).toEqual({ available: false });
    expect((await postSurvey(id, { usefulness: 4 })).status).toBe(409);
  });

  it("stores the answers once and stops offering it", async () => {
    const { id } = session();
    const sent = await postSurvey(id, { usefulness: 5, clarity: 3, would_repeat: null });
    expect(sent.status).toBe(201);
    expect(await sent.json()).toEqual({ submitted: true });
    expect(await (await getSurvey(id)).json()).toEqual({ available: false });
    const again = await postSurvey(id, { usefulness: 2 });
    expect(again.status).toBe(409);
    expect(await again.json()).toMatchObject({ error: { code: "http_error" } });
  });

  it("requires usefulness and integers from 1 to 5, and nothing else", async () => {
    const { id } = session();
    for (const body of [
      {},
      { clarity: 3 },
      { usefulness: 0 },
      { usefulness: 6 },
      { usefulness: 2.5 },
      { usefulness: "4" },
      { usefulness: true },
      { usefulness: 4, clarity: 9 },
      { usefulness: 4, comment: "texto libre" },
    ]) {
      const response = await postSurvey(id, body);
      expect(response.status).toBe(422);
      expect(await response.json()).toMatchObject({ error: { code: "validation_error" } });
    }
    expect((await postSurvey(id, { usefulness: 1 })).status).toBe(201);
  });
});

describe("rights of the participant in the simulated backend", () => {
  beforeEach(() => resetMockBackend());

  async function participant() {
    const created = await request(ENDPOINTS.participants, { method: "POST", body: ACCEPTANCE });
    return participantCookieOf(created)!;
  }

  it("downloads the data of a participant without an account as an attachment", async () => {
    const secret = await participant();
    addMockSession({ secret }, { state: "in_scenario", submitted: { pretest: true } });
    const response = await request(ENDPOINTS.myData, { participant: secret });
    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Disposition")).toBe('attachment; filename="nukyro-data.json"');
    const data = await response.json();
    expect(data.exclude_from_stats).toBe(false);
    expect(data.acceptances.map((item: { document_type: string }) => item.document_type)).toEqual(["privacy_notice", "terms"]);
    expect(data.sessions).toHaveLength(1);
  });

  it("refuses the download and the erasure to an account (403) and to a browser without a participant (401)", async () => {
    await request(ENDPOINTS.accountLogin, { method: "POST", body: {}, token: token() });
    await request(ENDPOINTS.participants, { method: "POST", body: ACCEPTANCE, token: token() });
    expect((await request(ENDPOINTS.myData, { token: token() })).status).toBe(403);
    expect((await request(ENDPOINTS.myData, { method: "DELETE", token: token() })).status).toBe(403);
    expect((await request(ENDPOINTS.myData)).status).toBe(401);
    expect((await request(ENDPOINTS.myData, { method: "DELETE" })).status).toBe(401);
  });

  it("erases the participant, removes its cookie and forgets it", async () => {
    const secret = await participant();
    addMockSession({ secret });
    const erased = await request(ENDPOINTS.myData, { method: "DELETE", participant: secret });
    expect(erased.status).toBe(204);
    expect(participantCookieOf(erased)).toBeNull();
    expect((await request(ENDPOINTS.sessions, { participant: secret })).status).toBe(401);
    expect((await request(ENDPOINTS.myData, { participant: secret })).status).toBe(401);
  });

  it("records the opposition to the statistics, with or without an account, and stops offering the survey", async () => {
    const secret = await participant();
    const session = addMockSession({ secret }, { state: "completed", nodeKey: "OUT_SOLID" });
    expect((await request(ENDPOINTS.statisticsOpposition, { method: "PUT", participant: secret })).status).toBe(204);
    expect((await request(ENDPOINTS.statisticsOpposition, { method: "PUT", participant: secret })).status).toBe(204);
    expect((await (await request(ENDPOINTS.myData, { participant: secret })).json()).exclude_from_stats).toBe(true);
    expect(await (await request(ENDPOINTS.survey(session.id), { participant: secret })).json()).toEqual({ available: false });

    await request(ENDPOINTS.accountLogin, { method: "POST", body: {}, token: token() });
    expect((await request(ENDPOINTS.statisticsOpposition, { method: "PUT", token: token() })).status).toBe(401);
    await request(ENDPOINTS.participants, { method: "POST", body: ACCEPTANCE, token: token() });
    expect((await request(ENDPOINTS.statisticsOpposition, { method: "PUT", token: token() })).status).toBe(204);
  });
});
