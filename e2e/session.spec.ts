import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { COOKIE_NAMES, openAccountMenu, sessionCookies, uniqueEmail } from "./support/session";

// Built at runtime: sample values only, never real credentials.
const PASSWORD = "Aa1".repeat(4);

test.use({ session: "none" });

/** Compares the whole path, so `/register?next=/pretest` never passes for `/pretest`. */
async function expectPath(page: Page, path: string) {
  await expect(page).toHaveURL((url) => `${url.pathname}${url.search}` === path);
}

function visible(page: Page) {
  return page.locator("[data-layout]").filter({ visible: true });
}

async function register(page: Page, email: string) {
  await visible(page).getByLabel("Apodo").fill("Ana");
  await visible(page).getByLabel("Correo electrónico").fill(email);
  await visible(page).getByLabel("Contraseña", { exact: true }).fill(PASSWORD);
  await visible(page).getByRole("button", { name: "Crear cuenta" }).click();
}

async function signIn(page: Page, email: string) {
  await visible(page).getByLabel("Correo electrónico").fill(email);
  await visible(page).getByLabel("Contraseña", { exact: true }).fill(PASSWORD);
  await visible(page).getByRole("button", { name: "Iniciar sesión" }).click();
}

test.describe("session · protected routes", () => {
  test("a journey page without a session goes to the login", async ({ page }) => {
    await page.goto("/pretest");
    await expectPath(page, "/login?next=%2Fpretest");
  });

  test("the instructions stay open without a session, to accept the documents there", async ({ page }) => {
    await page.goto("/instructions");
    await expectPath(page, "/instructions");
  });

  test("register, sign out and sign in again come back to the protected page", async ({ page }) => {
    const email = uniqueEmail();
    await page.goto("/register?next=/pretest");
    await register(page, email);
    await expectPath(page, "/pretest");

    // A full load, so the menu is not used while the redirect is still rendering.
    await page.goto("/pretest");
    await openAccountMenu(page);
    await expect(page.getByText(`Sesión iniciada como Ana (${email}).`).filter({ visible: true })).toBeVisible();
    await page.getByRole("button", { name: "Cerrar sesión" }).filter({ visible: true }).press("Enter");
    await expectPath(page, "/login");
    await expect.poll(async () => (await sessionCookies(page.context())).length).toBe(0);

    await page.goto("/pretest");
    await expectPath(page, "/login?next=%2Fpretest");
    await signIn(page, email);
    await expectPath(page, "/pretest");
  });

  test("an identity token the backend refuses is dropped and the journey asks for the login", async ({ page }) => {
    await page.context().addCookies([
      { name: COOKIE_NAMES.identity, value: "not-a-valid-token", url: "http://localhost:3000", httpOnly: true },
    ]);
    const summary = await (await page.request.get("/api/session")).json();
    expect(summary).toEqual({ status: "anonymous" });
    await expect.poll(async () => (await sessionCookies(page.context())).length).toBe(0);
    await page.goto("/summary");
    await expectPath(page, "/login?next=%2Fsummary");
  });
});

test.describe("session · the token never reaches the browser", () => {
  test("the cookie is httpOnly and neither the page nor /api/session shows the token", async ({ page }) => {
    await page.goto("/register");
    await register(page, uniqueEmail());
    await expectPath(page, "/");
    const cookies = await sessionCookies(page.context());
    expect(cookies.map((cookie) => cookie.name)).toEqual([COOKIE_NAMES.identity]);
    for (const cookie of cookies) {
      expect(cookie.httpOnly).toBe(true);
      expect(cookie.sameSite).toBe("Lax");
      expect(cookie.path).toBe("/");
    }
    expect(await page.evaluate(() => document.cookie)).not.toContain(COOKIE_NAMES.identity);

    const html = await page.content();
    const body = await (await page.request.get("/api/session")).text();
    for (const cookie of cookies) {
      expect(html).not.toContain(cookie.value);
      expect(body).not.toContain(cookie.value);
    }
    expect(JSON.parse(body)).toMatchObject({ status: "user", nickname: "Ana", hasParticipant: false });
  });

  test("/api/session refuses another origin", async ({ request }) => {
    const response = await request.get("/api/session", {
      headers: { Origin: "https://evil.example" },
    });
    expect(response.status()).toBe(403);
  });
});
