// @vitest-environment node
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetMockBackend } from "@/lib/server/mock-backend";
import { createCookieStore } from "@/test/cookies";

import { continueAsGuest, signIn, signOut, signUp } from "./actions";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT ${path}`);
  }),
}));

// Built at runtime: sample values only, never real credentials.
const PASSWORD = "a".repeat(10);
const EMAIL = "ana@correo.com";

describe("access Server Actions (simulated backend)", () => {
  let store: ReturnType<typeof createCookieStore>;

  beforeEach(() => {
    vi.stubEnv("MOCK_BACKEND", "true");
    vi.stubEnv("SESSION_COOKIE_NAME", "s");
    resetMockBackend();
    store = createCookieStore();
    vi.mocked(cookies).mockResolvedValue(store as never);
    vi.mocked(redirect).mockClear();
  });

  afterEach(() => vi.unstubAllEnvs());

  it("registers, stores the session cookies and goes back to the safe destination", async () => {
    await expect(signUp({ email: EMAIL, password: PASSWORD, noticeRead: true, next: "/pretest" })).rejects.toThrow(
      "NEXT_REDIRECT /pretest",
    );
    expect(store.has("s")).toBe(true);
    expect(store.has("s_refresh")).toBe(true);
  });

  it("never redirects outside the app", async () => {
    await expect(signUp({ email: EMAIL, password: PASSWORD, noticeRead: false, next: "https://evil.com" })).rejects.toThrow(
      "NEXT_REDIRECT /",
    );
  });

  it("validates again on the server", async () => {
    expect(await signIn({ email: "", password: "" })).toEqual({
      fieldErrors: { email: "Escribe tu correo electrónico.", password: "Escribe tu contraseña." },
    });
    expect(redirect).not.toHaveBeenCalled();
  });

  it("turns backend errors into form errors without a session", async () => {
    expect(await signIn({ email: EMAIL, password: PASSWORD })).toEqual({
      fieldErrors: { password: "El correo o la contraseña no son correctos." },
    });
    await signUp({ email: EMAIL, password: PASSWORD, noticeRead: false }).catch(() => undefined);
    store.jar.clear();
    expect(await signUp({ email: EMAIL, password: PASSWORD, noticeRead: false })).toEqual({
      fieldErrors: { email: "Ya existe una cuenta con este correo. Inicia sesión." },
    });
    expect(store.has("s")).toBe(false);
  });

  it("reports an unreachable backend as an error of the whole form", async () => {
    vi.stubEnv("MOCK_BACKEND", "false");
    vi.stubEnv("BACKEND_URL", "");
    expect(await signIn({ email: EMAIL, password: PASSWORD })).toEqual({
      formError: "No pudimos conectar con el servidor. Inténtalo de nuevo en unos minutos.",
    });
  });

  it("opens a guest session for \"Continuar sin cuenta\"", async () => {
    await expect(continueAsGuest("/instructions")).rejects.toThrow("NEXT_REDIRECT /instructions");
    expect(store.has("s")).toBe(true);
  });

  it("signs out: removes the cookies and goes to the login", async () => {
    await continueAsGuest().catch(() => undefined);
    await expect(signOut()).rejects.toThrow("NEXT_REDIRECT /login");
    expect(store.has("s")).toBe(false);
    expect(store.has("s_refresh")).toBe(false);
  });
});
