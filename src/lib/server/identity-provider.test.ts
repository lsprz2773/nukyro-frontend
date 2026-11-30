// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  defaultNickname,
  identityProvider,
  identityProviderName,
  MOCK_RESET_CODE,
  resetIdentityProvider,
  subjectOf,
} from "./identity-provider";
import { decodeMockIdToken } from "./mock-identity";

// Built at runtime: sample values only, never real credentials.
const PASSWORD = "Aa1".repeat(4);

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
      const result = await identityProvider().signUp({ email: "ana@correo.com", password: PASSWORD, nickname: "Ana" });
      if (result.status !== "signed_in") throw new Error("the mock signs in right away");
      expect(decodeMockIdToken(result.tokens.idToken)).toMatchObject({ email: "ana@correo.com", nickname: "Ana" });
      await expect(identityProvider().signIn({ email: "ANA@correo.com", password: PASSWORD })).resolves.toEqual({
        idToken: expect.any(String),
      });
      await expect(identityProvider().signIn({ email: "ana@correo.com", password: "Bb2".repeat(4) })).rejects.toMatchObject(
        { code: "invalid_credentials" },
      );
      await expect(
        identityProvider().signUp({ email: "ana@correo.com", password: PASSWORD, nickname: "Otra" }),
      ).rejects.toMatchObject({ code: "email_taken" });
    });

    it("resets the password with the fixed mock code", async () => {
      await identityProvider().signUp({ email: "ana@correo.com", password: PASSWORD, nickname: "Ana" });
      const next = "Cc3".repeat(4);
      await expect(identityProvider().confirmForgotPassword("ana@correo.com", "111111", next)).rejects.toMatchObject({
        code: "code_invalid",
      });
      await identityProvider().confirmForgotPassword("ana@correo.com", MOCK_RESET_CODE, next);
      await expect(identityProvider().signIn({ email: "ana@correo.com", password: next })).resolves.toBeTruthy();
      await expect(identityProvider().refresh("x")).resolves.toBeNull();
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
      ).resolves.toEqual({ status: "signed_in", tokens: { idToken: "issued" } });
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

  it("says Cognito is not set up without its region and client", async () => {
    vi.stubEnv("IDENTITY_PROVIDER", "cognito");
    vi.stubEnv("COGNITO_REGION", "");
    vi.stubEnv("COGNITO_CLIENT_ID", "");
    await expect(identityProvider().signIn({ email: "a@b.co", password: PASSWORD })).rejects.toMatchObject({
      code: "not_configured",
    });
  });

  describe("cognito", () => {
    let fetchMock: ReturnType<typeof vi.fn>;

    beforeEach(() => {
      vi.stubEnv("IDENTITY_PROVIDER", "cognito");
      vi.stubEnv("COGNITO_REGION", "us-east-1");
      vi.stubEnv("COGNITO_CLIENT_ID", "client-123");
      fetchMock = vi.fn();
      vi.stubGlobal("fetch", fetchMock);
    });

    const answer = (body: object, status = 200) =>
      fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body), { status }));
    const fail = (type: string, status = 400) => answer({ __type: `com.amazonaws#${type}`, message: "x" }, status);
    function sent(call = 0) {
      const [url, init] = fetchMock.mock.calls[call] as [string, RequestInit];
      const headers = init.headers as Record<string, string>;
      return { url, target: headers["X-Amz-Target"], body: JSON.parse(String(init.body)) };
    }

    it("signs up with email and nickname and waits for the emailed code", async () => {
      answer({ UserConfirmed: false, UserSub: "sub-1" });
      await expect(
        identityProvider().signUp({ email: " Ana@Correo.com", password: PASSWORD, nickname: "Ana" }),
      ).resolves.toEqual({ status: "confirmation_required" });
      expect(sent()).toEqual({
        url: "https://cognito-idp.us-east-1.amazonaws.com/",
        target: "AWSCognitoIdentityProviderService.SignUp",
        body: {
          ClientId: "client-123",
          Username: "ana@correo.com",
          Password: PASSWORD,
          UserAttributes: [
            { Name: "email", Value: "ana@correo.com" },
            { Name: "nickname", Value: "Ana" },
          ],
        },
      });
    });

    it("signs in with USER_PASSWORD_AUTH and keeps the refresh token", async () => {
      answer({ AuthenticationResult: { IdToken: "id-1", RefreshToken: "refresh-1" } });
      await expect(identityProvider().signIn({ email: "ana@correo.com", password: PASSWORD })).resolves.toEqual({
        idToken: "id-1",
        refreshToken: "refresh-1",
      });
      expect(sent().body).toMatchObject({
        AuthFlow: "USER_PASSWORD_AUTH",
        AuthParameters: { USERNAME: "ana@correo.com", PASSWORD: PASSWORD },
      });
    });

    it("renews the identity token without the password", async () => {
      answer({ AuthenticationResult: { IdToken: "id-2" } });
      await expect(identityProvider().refresh("refresh-1")).resolves.toEqual({ idToken: "id-2" });
      expect(sent().body).toEqual({
        ClientId: "client-123",
        AuthFlow: "REFRESH_TOKEN_AUTH",
        AuthParameters: { REFRESH_TOKEN: "refresh-1" },
      });
      expect(JSON.stringify(fetchMock.mock.calls)).not.toContain(PASSWORD);
    });

    it("confirms, resends and resets with the emailed code", async () => {
      answer({});
      answer({});
      answer({});
      answer({});
      await identityProvider().confirmSignUp("ana@correo.com", "123456");
      await identityProvider().resendCode("ana@correo.com");
      await identityProvider().forgotPassword("ana@correo.com");
      await identityProvider().confirmForgotPassword("ana@correo.com", "654321", PASSWORD);
      expect([0, 1, 2, 3].map((call) => sent(call).target.split(".")[1])).toEqual([
        "ConfirmSignUp",
        "ResendConfirmationCode",
        "ForgotPassword",
        "ConfirmForgotPassword",
      ]);
      expect(sent(0).body).toEqual({ ClientId: "client-123", Username: "ana@correo.com", ConfirmationCode: "123456" });
      expect(sent(3).body).toMatchObject({ ConfirmationCode: "654321", Password: PASSWORD });
    });

    it.each([
      ["NotAuthorizedException", "invalid_credentials"],
      ["UserNotFoundException", "invalid_credentials"],
      ["UsernameExistsException", "email_taken"],
      ["UserNotConfirmedException", "not_confirmed"],
      ["CodeMismatchException", "code_invalid"],
      ["ExpiredCodeException", "code_expired"],
      ["InvalidPasswordException", "password_policy"],
      ["LimitExceededException", "too_many_attempts"],
      ["InvalidParameterException", "invalid_data"],
      ["InternalErrorException", "unavailable"],
    ])("turns %s into %s", async (type, code) => {
      fail(type);
      await expect(identityProvider().signIn({ email: "a@b.co", password: PASSWORD })).rejects.toMatchObject({ code });
    });

    it("reports Cognito down and a challenge it does not handle", async () => {
      fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
      await expect(identityProvider().signIn({ email: "a@b.co", password: PASSWORD })).rejects.toMatchObject({
        code: "unavailable",
      });
      answer({ ChallengeName: "NEW_PASSWORD_REQUIRED", Session: "s" });
      await expect(identityProvider().signIn({ email: "a@b.co", password: PASSWORD })).rejects.toMatchObject({
        code: "unavailable",
      });
    });
  });
});
