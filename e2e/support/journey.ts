import { expect, type Locator, type Page } from "@playwright/test";

/**
 * Steps of the journey that other tests start from. They go through the views, so the simulated
 * backend keeps the same state a participant would leave.
 */

async function expectPath(page: Page, path: string) {
  await expect(page).toHaveURL((url) => url.pathname === path);
}

/** From the instructions (documents already accepted) to the pretest of a new session. */
export async function startSession(page: Page, view: Locator): Promise<void> {
  await page.goto("/instructions");
  await view.getByRole("button", { name: "Continuar al pretest" }).click();
  await expectPath(page, "/pretest");
}

/** Answers each question of the pretest with its first option, reviews and sends it. */
export async function completePretest(page: Page, view: Locator): Promise<void> {
  await page.goto("/pretest");
  for (let question = 0; question < 20; question++) {
    await view.getByRole("radiogroup").locator("label").first().click();
    await expect(view.getByRole("radio").first()).toBeChecked();
    const review = view.getByRole("button", { name: "Revisar respuestas" });
    if (await review.isVisible()) {
      await review.click();
      break;
    }
    await view.getByRole("button", { name: "Siguiente pregunta" }).click();
  }
  await view.getByRole("button", { name: "Enviar evaluación" }).click();
  await expect(view.getByRole("heading", { name: "Evaluación inicial enviada" })).toBeVisible();
}

/**
 * Plays the sample case of the simulated backend from its introduction to the outcome: the first
 * option and the first reason of each decision, and "Continuar" on every other node.
 */
export async function playCase(page: Page, view: Locator): Promise<void> {
  await page.goto("/case");
  await view.getByRole("button", { name: "Comenzar caso" }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/case/simulator");
  for (let step = 0; step < 20; step++) {
    if (new URL(page.url()).pathname === "/case/outcome") break;
    const options = view.getByRole("radiogroup");
    const next = view.getByRole("button", { name: "Continuar", exact: true });
    await expect(options.or(next).first()).toBeVisible();
    if (await next.isVisible()) {
      await next.click();
    } else {
      await options.locator("label").first().click();
      const reasons = view.getByRole("checkbox");
      if ((await reasons.count()) > 0) await reasons.first().check();
      await view.getByRole("button", { name: "Confirmar decisión" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "Confirmar y continuar" }).click();
    }
    await page.waitForLoadState("networkidle");
  }
  await expect(page).toHaveURL((url) => url.pathname === "/case/outcome");
}
