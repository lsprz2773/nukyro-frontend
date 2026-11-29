import type { BrowserContext, Page } from "@playwright/test";

import { issueMockTokens } from "../../src/lib/server/mock-tokens";

import { E2E_ORIGIN, E2E_SESSION_COOKIE } from "./env";

export const COOKIE_NAMES = { access: E2E_SESSION_COOKIE, refresh: `${E2E_SESSION_COOKIE}_refresh` };

/** Tokens of a guest session of the simulated backend ("Continuar sin cuenta"). */
export function guestTokens() {
  return issueMockTokens({ sub: `g_e2e_${Math.random().toString(36).slice(2)}`, kind: "guest" });
}

function cookie(name: string, value: string) {
  return { name, value, url: E2E_ORIGIN, httpOnly: true, sameSite: "Lax" as const };
}

/** Starts the context with both session cookies, as after "Continuar sin cuenta". */
export async function addGuestSession(context: BrowserContext): Promise<void> {
  const tokens = guestTokens();
  await context.addCookies([
    cookie(COOKIE_NAMES.access, tokens.accessToken),
    cookie(COOKIE_NAMES.refresh, tokens.refreshToken),
  ]);
}

/** Only the refresh cookie, as when the access cookie expired with its token. */
export async function addRefreshCookieOnly(context: BrowserContext, refreshToken: string): Promise<void> {
  await context.addCookies([cookie(COOKIE_NAMES.refresh, refreshToken)]);
}

export async function sessionCookies(context: BrowserContext) {
  const cookies = await context.cookies(E2E_ORIGIN);
  return cookies.filter((item) => item.name === COOKIE_NAMES.access || item.name === COOKIE_NAMES.refresh);
}

/** A new email for each test, so parallel tests never share an account. */
export function uniqueEmail(): string {
  return `ana.${Date.now().toString(36)}.${Math.random().toString(36).slice(2, 8)}@correo.com`;
}

/**
 * Opens the account menu of the visible layout (rail on desktop, "Menú" on mobile). It uses the
 * keyboard because the dev-server indicator of Next sits over the bottom of the rail.
 */
export async function openAccountMenu(page: Page): Promise<void> {
  const desktop = page.getByRole("button", { name: "Menú de usuario" }).filter({ visible: true });
  const button = (await desktop.count())
    ? desktop
    : page.getByRole("button", { name: "Abrir menú" }).filter({ visible: true });
  await button.press("Enter");
}
