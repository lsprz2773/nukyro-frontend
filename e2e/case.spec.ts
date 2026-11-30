import { expect, test } from "./fixtures";
import { completePretest, startSession } from "./support/journey";

test.describe("case · introduction", () => {
  test("waits for the pretest before the case", async ({ page, view }) => {
    await startSession(page, view);
    await page.goto("/case");
    await expect(page).toHaveURL(/\/pretest$/);
  });

  test("shows the case of the session and starts it", async ({ page, view }) => {
    await startSession(page, view);
    await completePretest(page, view);
    await view.getByRole("link", { name: "Conocer el caso" }).click();
    await expect(page).toHaveURL(/\/case$/);
    await expect(view.getByText("Tu equipo desarrolla la plataforma").first()).toBeVisible();
    await view.getByRole("button", { name: "Comenzar caso" }).click();
    await expect(page).toHaveURL(/\/case\/simulator$/);

    // The case already started: the introduction now only links to the simulator.
    await page.goto("/case");
    await expect(view.getByRole("link", { name: "Comenzar caso" })).toHaveAttribute("href", "/case/simulator");
  });
});

test.describe("case", () => {
  test("decides, confirms and reaches the journey", async ({ page, view }) => {
    await page.goto("/case/simulator");
    await view.getByRole("radiogroup").locator("label").nth(1).click();
    await view.getByRole("button", { name: "Confirmar decisión" }).click();
    const dialog = page.getByRole("dialog", { name: "Confirma tu decisión" });
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Confirmar y continuar" }).click();
    await expect(page).toHaveURL(/\/case\/outcome$/);
    await view.getByRole("link", { name: "Ver mi recorrido" }).click();
    await expect(page).toHaveURL(/\/case\/journey$/);
    await expect(view.getByRole("link", { name: "Continuar al postest" })).toBeVisible();
  });

  test("opens the support information", async ({ page, view }) => {
    await page.goto("/case/simulator");
    await view.getByRole("button", { name: /Información de apoyo|Consultar información de apoyo/ }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Permisos y propósito");
    await dialog.getByRole("button", { name: "Volver al simulador" }).click();
    await expect(dialog).toBeHidden();
  });

  test("opens the case context on desktop", async ({ page, view }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "the context panel exists on desktop");
    await page.goto("/case/simulator");
    await view.getByRole("button", { name: "Ver contexto completo" }).click();
    await expect(page.getByRole("dialog", { name: "Contexto del caso" })).toBeVisible();
  });

  test("previews the confirmation window", async ({ page }) => {
    await page.goto("/case/simulator?state=confirm");
    await expect(page.getByRole("dialog", { name: "Confirma tu decisión" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});
