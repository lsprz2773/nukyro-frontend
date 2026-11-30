// @vitest-environment node
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { backendCall, backendRequest } from "@/lib/server/backend";
import { ENDPOINTS } from "@/lib/server/contracts";
import { MOCK_RESET_CODE, resetIdentityProvider } from "@/lib/server/identity-provider";
import { MOCK_DOCUMENT_VERSION, resetMockBackend } from "@/lib/server/mock-backend";
import { decodeMockIdToken } from "@/lib/server/mock-identity";
import { createCookieStore } from "@/test/cookies";

import {
  confirmAccount,
  continueWithoutAccount,
  requestPasswordReset,
  resendConfirmation,
  resetPassword,
  signIn,
  signOut,
  signUp,
} from "./actions";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT ${path}`);
  }),
}));

// Built at runtime: sample values only, never real credentials.
const PASSWORD = "Aa1".repeat(4);
const EMAIL = "ana@correo.com";
const ACCOUNT = { nickname: "Ana", email: EMAIL, password: PASSWORD };

describe("access Server Actions (simulated backend)", () => {
  let store: ReturnType<typeof createCookieStore>;

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "true");
    vi.stubEnv("SESSION_COOKIE_NAME", "s");
    resetMockBackend();
    resetIdentityProvider();
    store = createCookieStore();
    vi.mocked(cookies).mockResolvedValue(store as never);
    vi.mocked(redirect).mockClear();
  });

  afterEach(() => vi.unstubAllEnvs());

  it("registers, keeps the identity token and goes back to the safe destination", async () => {
    await expect(signUp({ ...ACCOUNT, next: "/pretest" })).rejects.toThrow("NEXT_REDIRECT /pretest");
    const claims = decodeMockIdToken(store.get("s")?.value);
    expect(claims).toMatchObject({ email: EMAIL, nickname: "Ana" });
    // The account exists in the backend.
    const account = await backendRequest(ENDPOINTS.account, { token: store.get("s")?.value });
    expect(account).toMatchObject({ nickname: "Ana", email: EMAIL });
  });

  it("never redirects outside the app", async () => {
    await expect(signUp({ ...ACCOUNT, next: "https://evil.com" })).rejects.toThrow("NEXT_REDIRECT /");
  });

  it("validates again on the server", async () => {
    expect(await signIn({ email: "", password: "" })).toEqual({
      fieldErrors: { email: "Escribe tu correo electrónico.", password: "Escribe tu contraseña." },
    });
    expect(await signUp({ nickname: " ", email: EMAIL, password: PASSWORD })).toEqual({
      fieldErrors: { nickname: "Escribe cómo quieres que te llamemos." },
    });
    expect(redirect).not.toHaveBeenCalled();
  });

  it("turns identity errors into field errors without a session", async () => {
    expect(await signIn({ email: EMAIL, password: PASSWORD })).toEqual({
      fieldErrors: { password: "El correo o la contraseña no son correctos." },
    });
    await signUp(ACCOUNT).catch(() => undefined);
    store.jar.clear();
    expect(await signUp(ACCOUNT)).toEqual({
      fieldErrors: { email: "Ya existe una cuenta con este correo. Inicia sesión." },
    });
    expect(store.has("s")).toBe(false);
  });

  it("signs in to an existing account", async () => {
    await signUp(ACCOUNT).catch(() => undefined);
    store.jar.clear();
    await expect(signIn({ email: EMAIL, password: PASSWORD, next: "/summary" })).rejects.toThrow(
      "NEXT_REDIRECT /summary",
    );
    expect(store.has("s")).toBe(true);
  });

  it("moves the progress of a participant without an account to the account and drops its cookie", async () => {
    const created = await backendCall(ENDPOINTS.participants, {
      method: "POST",
      body: { age_confirmed: true, privacy_notice_version: MOCK_DOCUMENT_VERSION, terms_version: MOCK_DOCUMENT_VERSION },
    });
    store.set("s_participant", created.participant as string);
    await signUp(ACCOUNT).catch(() => undefined);
    expect(store.has("s_participant")).toBe(false);
    const sessions = await backendRequest(ENDPOINTS.sessions, { token: store.get("s")?.value });
    expect(sessions).toEqual({ sessions: [] });
  });

  it("reports an unreachable identity provider as an error of the whole form", async () => {
    vi.stubEnv("MOCK_BACKEND", "false");
    vi.stubEnv("IDENTITY_ISSUER_URL", "");
    expect(await signIn({ email: EMAIL, password: PASSWORD })).toEqual({
      formError: "No pudimos conectar con el servidor. Inténtalo de nuevo en unos minutos.",
    });
  });

  it("sends \"Continuar sin cuenta\" to the instructions, where the participant is born", async () => {
    await expect(continueWithoutAccount()).rejects.toThrow("NEXT_REDIRECT /instructions");
    expect(store.jar.size).toBe(0);
  });

  it("signs out: removes the cookies and goes to the login", async () => {
    await signUp(ACCOUNT).catch(() => undefined);
    await expect(signOut()).rejects.toThrow("NEXT_REDIRECT /login");
    expect(store.has("s")).toBe(false);
    expect(store.has("s_participant")).toBe(false);
  });

  it("resets the password with the emailed code and keeps the email out of the URL", async () => {
    await signUp(ACCOUNT).catch(() => undefined);
    await signOut().catch(() => undefined);
    expect(await requestPasswordReset({ email: EMAIL })).toEqual({
      notice: "Si hay una cuenta con ese correo, te enviamos un código para crear una contraseña nueva.",
    });
    expect(store.get("s_pending")?.value).toBe(EMAIL);
    const next = "Bb2".repeat(4);
    expect(await resetPassword({ code: "111111", password: next })).toEqual({
      fieldErrors: { code: "El código no es correcto. Revísalo en tu correo." },
    });
    await expect(resetPassword({ code: MOCK_RESET_CODE, password: next })).rejects.toThrow(
      "NEXT_REDIRECT /login?notice=password-reset",
    );
    expect(store.has("s_pending")).toBe(false);
    await expect(signIn({ email: EMAIL, password: next })).rejects.toThrow("NEXT_REDIRECT /");
  });

  it("asks to start again when the pending email is gone", async () => {
    expect(await confirmAccount({ code: "123456" })).toEqual({
      formError: "No encontramos el correo de este paso. Vuelve a empezar.",
    });
    expect(await resendConfirmation()).toEqual({ formError: "No encontramos el correo de este paso. Vuelve a empezar." });
    expect(await confirmAccount({ code: "12" })).toEqual({ fieldErrors: { code: "El código tiene 6 dígitos." } });
  });
});

describe("access Server Actions with Cognito", () => {
  let store: ReturnType<typeof createCookieStore>;
  let fetchMock: ReturnType<typeof vi.fn>;
  const answer = (body: object, status = 200) =>
    fetchMock.mockResolvedValueOnce(new Response(JSON.stringify(body), { status }));

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "true");
    vi.stubEnv("SESSION_COOKIE_NAME", "s");
    vi.stubEnv("IDENTITY_PROVIDER", "cognito");
    vi.stubEnv("COGNITO_REGION", "us-east-1");
    vi.stubEnv("COGNITO_CLIENT_ID", "client-123");
    resetMockBackend();
    store = createCookieStore();
    vi.mocked(cookies).mockResolvedValue(store as never);
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("signs up, waits for the code and sends the person to sign in after confirming", async () => {
    answer({ UserConfirmed: false });
    await expect(signUp(ACCOUNT)).rejects.toThrow("NEXT_REDIRECT /register/confirm");
    expect(store.get("s_pending")?.value).toBe(EMAIL);
    expect(store.has("s")).toBe(false);
    answer({});
    await expect(confirmAccount({ code: "123456" })).rejects.toThrow("NEXT_REDIRECT /login?notice=account-confirmed");
    expect(store.has("s_pending")).toBe(false);
  });

  it("sends an account that never confirmed its email back to the code, with a new one", async () => {
    answer({ __type: "UserNotConfirmedException" }, 400);
    answer({});
    await expect(signIn({ email: EMAIL, password: PASSWORD })).rejects.toThrow("NEXT_REDIRECT /register/confirm");
    const [, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect((init.headers as Record<string, string>)["X-Amz-Target"]).toContain("ResendConfirmationCode");
  });

  it("does not say whether an email has an account when asking for a reset", async () => {
    answer({ __type: "UserNotFoundException" }, 400);
    expect(await requestPasswordReset({ email: "nadie@correo.com" })).toEqual({
      notice: "Si hay una cuenta con ese correo, te enviamos un código para crear una contraseña nueva.",
    });
  });
});
