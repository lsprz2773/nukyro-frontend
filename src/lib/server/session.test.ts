// @vitest-environment node
import { cookies } from "next/headers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createCookieStore } from "@/test/cookies";

import type { AuthTokens } from "./contracts";
import {
  clearSessionCookies,
  hasSessionCookies,
  readSessionTokens,
  sessionCookieOptions,
  setSessionCookies,
} from "./session";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));

const TOKENS: AuthTokens = {
  tokenType: "Bearer",
  accessToken: "access-1",
  expiresIn: 900,
  refreshToken: "refresh-1",
  refreshExpiresIn: 604800,
};

describe("session cookies", () => {
  let store: ReturnType<typeof createCookieStore>;

  beforeEach(() => {
    vi.stubEnv("SESSION_COOKIE_NAME", "test_session");
    store = createCookieStore();
    vi.mocked(cookies).mockResolvedValue(store as never);
  });

  afterEach(() => vi.unstubAllEnvs());

  it("stores both tokens in httpOnly, SameSite=Lax cookies that expire with them", async () => {
    await setSessionCookies(TOKENS);
    expect(store.jar.get("test_session")).toEqual({
      value: "access-1",
      options: { httpOnly: true, secure: false, sameSite: "lax", path: "/", maxAge: 900 },
    });
    expect(store.jar.get("test_session_refresh")).toEqual({
      value: "refresh-1",
      options: { httpOnly: true, secure: false, sameSite: "lax", path: "/", maxAge: 604800 },
    });
  });

  it("marks the cookies Secure in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(sessionCookieOptions(60).secure).toBe(true);
  });

  it("reads the tokens back", async () => {
    expect(await hasSessionCookies()).toBe(false);
    await setSessionCookies(TOKENS);
    expect(await readSessionTokens()).toEqual({ accessToken: "access-1", refreshToken: "refresh-1" });
    expect(await hasSessionCookies()).toBe(true);
  });

  it("removes both cookies with the same attributes and maxAge 0", async () => {
    await setSessionCookies(TOKENS);
    await clearSessionCookies();
    expect(store.jar.get("test_session")?.options).toMatchObject({ httpOnly: true, path: "/", maxAge: 0 });
    expect(store.jar.get("test_session_refresh")?.options).toMatchObject({ maxAge: 0 });
    expect(await readSessionTokens()).toEqual({ accessToken: undefined, refreshToken: undefined });
  });
});
