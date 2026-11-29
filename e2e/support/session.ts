import { expect, type BrowserContext, type Page } from "@playwright/test";

import { newMockParticipantSecret } from "../../src/lib/server/mock-identity";

import { E2E_ORIGIN, E2E_SESSION_COOKIE } from "./env";

/** Cookies of the BFF: the identity token of an account and the participant secret. */
export const COOKIE_NAMES = { identity: E2E_SESSION_COOKIE, participant: `${E2E_SESSION_COOKIE}_participant` };

function cookie(name: string, value: string) {
  return { name, value, url: E2E_ORIGIN, httpOnly: true, sameSite: "Lax" as const };
}

/**
 * Starts the context as a participant without an account, as after "Continuar sin cuenta" and the
 * three acceptances. The simulated backend accepts any secret made by `newMockParticipantSecret`.
 */
export async function addParticipantSession(context: BrowserContext): Promise<void> {
  await context.addCookies([cookie(COOKIE_NAMES.participant, newMockParticipantSecret())]);
}

export async function sessionCookies(context: BrowserContext) {
  const cookies = await context.cookies(E2E_ORIGIN);
  const names: string[] = Object.values(COOKIE_NAMES);
  return cookies.filter((item) => names.includes(item.name));
}

/** A new email for each test, so parallel tests never share an account. */
export function uniqueEmail(): string {
  return `ana.${Date.now().toString(36)}.${Math.random().toString(36).slice(2, 8)}@correo.com`;
}

/**
 * Opens the account menu of the visible layout (rail on desktop, "Menú" on mobile). It uses the
 * keyboard because the dev-server indicator of Next sits over the bottom of the rail, and retries
 * because pages with a preview state stream in after hydration and can replace the button.
 */
export async function openAccountMenu(page: Page): Promise<void> {
  const desktop = page.getByRole("button", { name: "Menú de usuario" }).filter({ visible: true });
  const isDesktop = (await desktop.count()) > 0;
  const button = isDesktop
    ? desktop
    : page.getByRole("button", { name: "Abrir menú" }).filter({ visible: true });
  const panel = isDesktop
    ? page.getByRole("region", { name: "Tu cuenta" })
    : page.getByRole("dialog", { name: "Menú" });
  await expect(async () => {
    if (!(await panel.isVisible())) await button.press("Enter");
    await expect(panel).toBeVisible({ timeout: 2_000 });
  }).toPass({ timeout: 20_000 });
}
