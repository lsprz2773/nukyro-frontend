// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";

import { participantCookieOf } from "./backend";
import { BACKEND_PARTICIPANT_COOKIE, ENDPOINTS } from "./contracts";
import { MOCK_DOCUMENT_VERSION, mockBackend, resetMockBackend } from "./mock-backend";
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
