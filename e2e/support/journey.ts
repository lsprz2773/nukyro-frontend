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
