import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import {
  COOKIE_NAMES,
  addRefreshCookieOnly,
  guestTokens,
  openAccountMenu,
  sessionCookies,
  uniqueEmail,
} from "./support/session";

// Built at runtime: sample values only, never real credentials.
const PASSWORD = "a".repeat(10);

test.use({ session: "none" });

/** Compares the whole path, so `/register?next=/pretest` never passes for `/pretest`. */
async function expectPath(page: Page, path: string) {
  await expect(page).toHaveURL((url) => `${url.pathname}${url.search}` === path);
}

function visible(page: Page) {
  return page.locator("[data-layout]").filter({ visible: true });
}

async function fillAccessForm(page: Page, email: string, submit: string) {
  await visible(page).getByLabel("Correo electrónico").fill(email);
  await visible(page).getByLabel("Contraseña", { exact: true }).fill(PASSWORD);
  await visible(page).getByRole("button", { name: submit }).click();
}

test.describe("session · protected routes", () => {
  test("a journey page without a session goes to the login", async ({ page }) => {
    await page.goto("/pretest");
    await expectPath(page, "/login?next=%2Fpretest");
  });

  test("register, sign out and sign in again come back to the protected page", async ({ page }) => {
    const email = uniqueEmail();
    await page.goto("/register?next=/pretest");
    await fillAccessForm(page, email, "Crear cuenta");
    await expectPath(page, "/pretest");

    // A full load, so the menu is not used while the redirect is still rendering.
    await page.goto("/pretest");
    await openAccountMenu(page);
    await expect(page.getByText(`Sesión iniciada como ${email}.`).filter({ visible: true })).toBeVisible();
    await page.getByRole("button", { name: "Cerrar sesión" }).filter({ visible: true }).press("Enter");
    await expectPath(page, "/login");
    await expect.poll(async () => (await sessionCookies(page.context())).length).toBe(0);

    await page.goto("/pretest");
    await expectPath(page, "/login?next=%2Fpretest");
    await fillAccessForm(page, email, "Iniciar sesión");
    await expectPath(page, "/pretest");
  });
});

test.describe("session · renewal", () => {
  test("an expired access cookie is renewed with the refresh token", async ({ page }) => {
    await addRefreshCookieOnly(page.context(), guestTokens().refreshToken);
    await page.goto("/instructions");
    await expectPath(page, "/instructions");
    const names = (await sessionCookies(page.context())).map((cookie) => cookie.name).sort();
    expect(names).toEqual([COOKIE_NAMES.access, COOKIE_NAMES.refresh].sort());
  });

  test("a refused refresh token removes the cookies and goes to the login", async ({ page }) => {
    await addRefreshCookieOnly(page.context(), "mock.refresh.not-valid");
    await page.goto("/instructions");
    await expectPath(page, "/login?next=%2Finstructions");
    expect(await sessionCookies(page.context())).toHaveLength(0);
  });
});

test.describe("session · the token never reaches the browser", () => {
  test("the cookies are httpOnly and neither the page nor /api/session shows the token", async ({
    page,
  }) => {
    await page.goto("/register");
    await fillAccessForm(page, uniqueEmail(), "Crear cuenta");
    await expectPath(page, "/");
    const cookies = await sessionCookies(page.context());
    expect(cookies).toHaveLength(2);
    for (const cookie of cookies) {
      expect(cookie.httpOnly).toBe(true);
      expect(cookie.sameSite).toBe("Lax");
      expect(cookie.path).toBe("/");
    }
    expect(await page.evaluate(() => document.cookie)).not.toContain(COOKIE_NAMES.access);

    const html = await page.content();
    const body = await (await page.request.get("/api/session")).text();
    for (const cookie of cookies) {
      expect(html).not.toContain(cookie.value);
      expect(body).not.toContain(cookie.value);
    }
    expect(JSON.parse(body)).toMatchObject({ status: "user" });
  });

  test("/api/session refuses another origin", async ({ request }) => {
    const response = await request.get("/api/session", {
      headers: { Origin: "https://evil.example" },
    });
    expect(response.status()).toBe(403);
  });
});
