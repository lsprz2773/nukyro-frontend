// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  defaultNickname,
  identityProvider,
  identityProviderName,
  resetIdentityProvider,
  subjectOf,
} from "./identity-provider";
import { decodeMockIdToken } from "./mock-identity";

// Built at runtime: sample values only, never real credentials.
const PASSWORD = "a".repeat(10);

describe("identity provider", () => {
  beforeEach(() => resetIdentityProvider());
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("uses the in-memory accounts with the simulated backend and the local issuer otherwise", () => {
    vi.stubEnv("MOCK_BACKEND", "true");
    expect(identityProviderName()).toBe("mock");
    vi.stubEnv("MOCK_BACKEND", "false");
    expect(identityProviderName()).toBe("dev-issuer");
    vi.stubEnv("IDENTITY_PROVIDER", "cognito");
    expect(identityProviderName()).toBe("cognito");
  });

  it("gives the same subject to the same email, whatever its case", () => {
    expect(subjectOf(" Ana@Correo.com ")).toBe(subjectOf("ana@correo.com"));
    expect(subjectOf("ana@correo.com")).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    expect(subjectOf("ana@correo.com")).not.toBe(subjectOf("beto@correo.com"));
  });

  it("names an unknown nickname after the email", () => {
    expect(defaultNickname("Ana.Lopez@correo.com")).toBe("ana.lopez");
    expect(defaultNickname(`${"a".repeat(60)}@correo.com`)).toHaveLength(40);
  });

  describe("mock", () => {
    beforeEach(() => vi.stubEnv("MOCK_BACKEND", "true"));

    it("signs up, then signs in only with the right password", async () => {
      const token = await identityProvider().signUp({ email: "ana@correo.com", password: PASSWORD, nickname: "Ana" });
      expect(decodeMockIdToken(token)).toMatchObject({ email: "ana@correo.com", nickname: "Ana" });
      await expect(identityProvider().signIn({ email: "ANA@correo.com", password: PASSWORD })).resolves.toEqual(
        expect.any(String),
      );
      await expect(identityProvider().signIn({ email: "ana@correo.com", password: "b".repeat(10) })).rejects.toMatchObject(
        { code: "invalid_credentials" },
      );
      await expect(
        identityProvider().signUp({ email: "ana@correo.com", password: PASSWORD, nickname: "Otra" }),
      ).rejects.toMatchObject({ code: "email_taken" });
    });
  });

  describe("dev-issuer", () => {
    let fetchMock: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      vi.stubEnv("MOCK_BACKEND", "false");
      vi.stubEnv("IDENTITY_ISSUER_URL", "http://127.0.0.1:9999/");
      fetchMock = vi.fn().mockImplementation(async () => Response.json({ id_token: "issued" }));
      vi.stubGlobal("fetch", fetchMock);
    });

    function sentBody(call = 0) {
      const [url, init] = fetchMock.mock.calls[call] as [string, RequestInit];
      return { url, body: JSON.parse(String(init.body)) };
    }

    it("asks the issuer for a token with a stable subject and the nickname given on sign-up", async () => {
      await expect(
        identityProvider().signUp({ email: "ana@correo.com", password: PASSWORD, nickname: "Ana" }),
      ).resolves.toBe("issued");
      expect(sentBody()).toEqual({
        url: "http://127.0.0.1:9999/token",
        body: { sub: subjectOf("ana@correo.com"), email: "ana@correo.com", nickname: "Ana" },
      });
      await identityProvider().signIn({ email: "ana@correo.com", password: PASSWORD });
      expect(sentBody(1).body).toEqual(sentBody(0).body);
    });

    it("never sends the password to the issuer", async () => {
      await identityProvider().signIn({ email: "beto@correo.com", password: PASSWORD });
      expect(JSON.stringify(fetchMock.mock.calls)).not.toContain(PASSWORD);
      expect(sentBody().body.nickname).toBe("beto");
    });

    it("reports an issuer that does not answer or is not set up", async () => {
      fetchMock.mockRejectedValue(new TypeError("fetch failed"));
      await expect(identityProvider().signIn({ email: "a@b.co", password: PASSWORD })).rejects.toMatchObject({
        code: "unavailable",
      });
      fetchMock.mockResolvedValue(new Response("nope", { status: 500 }));
      await expect(identityProvider().signIn({ email: "a@b.co", password: PASSWORD })).rejects.toMatchObject({
        code: "unavailable",
      });
      vi.stubEnv("IDENTITY_ISSUER_URL", "");
      await expect(identityProvider().signIn({ email: "a@b.co", password: PASSWORD })).rejects.toMatchObject({
        code: "not_configured",
      });
    });
  });

  it("leaves Cognito pending until there is a user pool", async () => {
    vi.stubEnv("IDENTITY_PROVIDER", "cognito");
    await expect(identityProvider().signIn({ email: "a@b.co", password: PASSWORD })).rejects.toMatchObject({
      code: "not_configured",
    });
  });
});
