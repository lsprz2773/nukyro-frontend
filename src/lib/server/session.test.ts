// @vitest-environment node
import { cookies } from "next/headers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createCookieStore } from "@/test/cookies";

import { issueMockIdToken } from "./mock-identity";
import {
  PARTICIPANT_MAX_AGE_SECONDS,
  applyParticipantCookie,
  clearSessionCookies,
  hasSessionCookies,
  identityMaxAge,
  readCredentials,
  sessionCookieOptions,
  setIdentityCookie,
  setParticipantCookie,
} from "./session";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));

const NOW = Date.UTC(2026, 10, 29, 12, 0, 0);
const identity = { sub: "s-1", email: "ana@correo.com", nickname: "Ana" };

describe("session cookies", () => {
  let store: ReturnType<typeof createCookieStore>;

  beforeEach(() => {
    vi.stubEnv("SESSION_COOKIE_NAME", "test_session");
    store = createCookieStore();
    vi.mocked(cookies).mockResolvedValue(store as never);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it("keeps the identity token in an httpOnly cookie that goes a minute before the token", async () => {
    vi.useFakeTimers({ now: NOW });
    const token = issueMockIdToken(identity, NOW);
    await setIdentityCookie(token);
    expect(store.jar.get("test_session")).toEqual({
      value: token,
      options: { httpOnly: true, secure: false, sameSite: "lax", path: "/", maxAge: 3540 },
    });
  });

  it("never lets the identity cookie live past one hour after the token was issued", () => {
    const issuedLongAgo = issueMockIdToken(identity, NOW - 50 * 60 * 1000);
    expect(identityMaxAge(issuedLongAgo, NOW)).toBe(10 * 60 - 60);
    expect(identityMaxAge(issueMockIdToken(identity, NOW - 2 * 60 * 60 * 1000), NOW)).toBe(0);
    expect(identityMaxAge("not-a-jwt", NOW)).toBe(3540);
  });

  it("keeps the participant secret 30 days, like the backend's cookie", async () => {
    await setParticipantCookie("secret-1");
    expect(store.jar.get("test_session_participant")).toEqual({
      value: "secret-1",
      options: { httpOnly: true, secure: false, sameSite: "lax", path: "/", maxAge: PARTICIPANT_MAX_AGE_SECONDS },
    });
  });

  it("marks the cookies Secure in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(sessionCookieOptions(60).secure).toBe(true);
  });

  it("reads both credentials back", async () => {
    expect(await hasSessionCookies()).toBe(false);
    await setIdentityCookie("token-1");
    await setParticipantCookie("secret-1");
    expect(await readCredentials()).toEqual({ token: "token-1", participant: "secret-1" });
    expect(await hasSessionCookies()).toBe(true);
  });

  it("follows what the backend did with its participant cookie", async () => {
    await applyParticipantCookie(undefined);
    expect(store.jar.size).toBe(0);
    await applyParticipantCookie("secret-2");
    expect((await readCredentials()).participant).toBe("secret-2");
    await applyParticipantCookie(null);
    expect((await readCredentials()).participant).toBeUndefined();
  });

  it("removes both cookies with the same attributes and maxAge 0", async () => {
    await setIdentityCookie("token-1");
    await setParticipantCookie("secret-1");
    await clearSessionCookies();
    expect(store.jar.get("test_session")?.options).toMatchObject({ httpOnly: true, path: "/", maxAge: 0 });
    expect(store.jar.get("test_session_participant")?.options).toMatchObject({ maxAge: 0 });
    expect(await readCredentials()).toEqual({ token: undefined, participant: undefined });
  });
});
