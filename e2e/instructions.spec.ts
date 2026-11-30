import type { Locator, Page } from "@playwright/test";

import { expect, test } from "./fixtures";
import { COOKIE_NAMES, sessionCookies, uniqueEmail } from "./support/session";

// Built at runtime: sample values only, never real credentials.
const PASSWORD = "Aa1".repeat(4);

async function acceptAll(view: Locator) {
  await view.getByRole("checkbox", { name: "Tengo 18 años o más." }).check();
  await view.getByRole("checkbox", { name: /He leído y acepto el Aviso de privacidad/ }).check();
  await view.getByRole("checkbox", { name: /Acepto los Términos y condiciones/ }).check();
}

async function expectPath(page: Page, path: string) {
  await expect(page).toHaveURL((url) => `${url.pathname}${url.search}` === path);
}

test.describe("instructions · participant without an account", () => {
  test.use({ session: "none" });

  test("continuing without an account accepts the three documents and starts the session", async ({
    page,
    view,
  }) => {
    await page.goto("/login");
    await view.getByRole("button", { name: "Continuar sin cuenta" }).click();
    await expectPath(page, "/instructions");
    await expect(view.getByRole("heading", { name: "El recorrido, en breve" })).toBeVisible();

    await view.getByRole("button", { name: "Continuar al pretest" }).click();
    await expect(view.getByText("Marca las tres casillas para continuar.")).toBeVisible();
    await acceptAll(view);
    await view.getByRole("button", { name: "Continuar al pretest" }).click();
    await expectPath(page, "/pretest");

    const names = (await sessionCookies(page.context())).map((cookie) => cookie.name);
    expect(names).toEqual([COOKIE_NAMES.participant]);
  });

  test("shows the notice in force of the backend", async ({ page, view }) => {
    await page.goto("/instructions");
    await view.getByRole("button", { name: "Consultar información completa" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Contacto y ejercicio de derechos");
    await expect(dialog).toContainText("Términos y condiciones (ejemplo) · versión MOCK-1");
    await dialog.getByRole("button", { name: "Volver a instrucciones" }).click();
    await expect(dialog).toBeHidden();
  });
});

test.describe("instructions · account", () => {
  test.use({ session: "none" });

  test("a new account accepts the documents before its first session", async ({ page, view }) => {
    await page.goto("/register");
    await view.getByLabel("Apodo").fill("Ana");
    await view.getByLabel("Correo electrónico").fill(uniqueEmail());
    await view.getByLabel("Contraseña", { exact: true }).fill(PASSWORD);
    await view.getByRole("button", { name: "Crear cuenta" }).click();
    await expectPath(page, "/");

    await page.goto("/");
    await view.getByRole("link", { name: "Comenzar" }).click();
    await expectPath(page, "/instructions");
    await acceptAll(view);
    await view.getByRole("button", { name: "Continuar al pretest" }).click();
    await expectPath(page, "/pretest");
  });
});

test.describe("instructions · participant who already accepted", () => {
  test("starts without the boxes, then the welcome view resumes that session", async ({ page, view }) => {
    await page.goto("/");
    await view.getByRole("link", { name: "Comenzar" }).click();
    await expectPath(page, "/instructions");
    await expect(view.getByRole("checkbox")).toHaveCount(0);
    await view.getByRole("button", { name: "Continuar al pretest" }).click();
    await expectPath(page, "/pretest");

    await page.goto("/");
    await expect(view.getByText("Encontramos una sesión en curso.")).toBeVisible();
    await expect(view.getByRole("link", { name: "Reanudar" })).toHaveAttribute("href", "/pretest");

    await view.getByRole("button", { name: "Comenzar nueva sesión" }).click();
    await page.getByRole("dialog").getByRole("link", { name: "Continuar" }).click();
    await expectPath(page, "/instructions?new=1");
    await view.getByRole("button", { name: "Continuar al pretest" }).click();
    await expectPath(page, "/pretest");
  });

  test("opens with the notice in the preview state", async ({ page }) => {
    await page.goto("/instructions?state=notice");
    // The preview content streams in after the shell; wait until the window has the focus.
    await expect(page.getByRole("dialog")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});
