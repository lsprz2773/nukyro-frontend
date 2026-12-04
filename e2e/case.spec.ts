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

test.describe("case · simulator with the backend", () => {
  test("decides with reasons, goes through an event and reaches the outcome and the journey", async ({
    page,
    view,
  }) => {
    await startSession(page, view);
    await completePretest(page, view);
    await page.goto("/case");
    await view.getByRole("button", { name: "Comenzar caso" }).click();
    await expect(view.getByRole("heading", { name: "Qué datos pedir" })).toBeVisible();

    // First decision: an option and at least one reason.
    await view.getByRole("radiogroup").locator("label").nth(2).click();
    await expect(view.getByRole("button", { name: /Elige al menos una razón|Confirmar decisión/ })).toBeDisabled();
    await view.getByRole("checkbox", { name: "Todo dato pedido requiere un fin claro." }).check();
    await view.getByRole("button", { name: "Confirmar decisión" }).click();
    const dialog = page.getByRole("dialog", { name: "Confirma tu decisión" });
    await expect(dialog).toContainText("Todo dato pedido requiere un fin claro.");
    await dialog.getByRole("button", { name: "Confirmar y continuar" }).click();

    // The backend chose an event: it is shown before the next decision.
    await expect(view.getByRole("heading", { name: "Aviso de seguridad" })).toBeVisible();
    await view.getByRole("button", { name: "Continuar" }).click();

    // Second decision: no reasons asked.
    await expect(view.getByRole("heading", { name: "Quién revisa los rechazos" })).toBeVisible();
    await expect(view.getByRole("checkbox")).toHaveCount(0);
    await view.getByRole("radiogroup").locator("label").first().click();
    await view.getByRole("button", { name: "Confirmar decisión" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Confirmar y continuar" }).click();

    await expect(page).toHaveURL(/\/case\/outcome$/);
    await expect(view.getByRole("heading", { name: "Una plataforma confiable" })).toBeVisible();
    await expect(view.getByText("Aviso de seguridad").first()).toBeVisible();
    await view.getByRole("link", { name: "Ver mi recorrido" }).click();
    await expect(page).toHaveURL(/\/case\/journey$/);
    await expect(view.getByText("Una plataforma confiable")).toBeVisible();
    await expect(view.getByRole("textbox")).toHaveCount(0);
    await expect(view.getByRole("link", { name: "Continuar al postest" })).toBeVisible();

    // The simulator now leads to the pending final evaluation, and the welcome view resumes there.
    await page.goto("/case/simulator");
    await expect(page).toHaveURL(/\/posttest$/);
    await page.goto("/");
    await expect(view.getByRole("link", { name: "Reanudar" })).toHaveAttribute("href", "/posttest");
  });

  test("the outcome waits for the case", async ({ page, view }) => {
    await startSession(page, view);
    await page.goto("/case/outcome");
    await expect(page).toHaveURL(/\/pretest$/);
  });
});

test.describe("case · preview", () => {
  test("decides and confirms the sample dilemma", async ({ page, view }) => {
    await page.goto("/case/simulator?state=default");
    await view.getByRole("radiogroup").locator("label").nth(1).click();
    await view.getByRole("button", { name: "Confirmar decisión" }).click();
    await expect(page.getByRole("dialog", { name: "Confirma tu decisión" })).toBeVisible();
  });

  test("opens the support information", async ({ page, view }) => {
    await page.goto("/case/simulator?state=default");
    await view.getByRole("button", { name: /Información de apoyo|Consultar información de apoyo/ }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Permisos y propósito");
    await dialog.getByRole("button", { name: "Volver al simulador" }).click();
    await expect(dialog).toBeHidden();
  });

  test("opens the case context on desktop", async ({ page, view }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "the context panel exists on desktop");
    await page.goto("/case/simulator?state=default");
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
