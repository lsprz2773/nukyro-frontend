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

/** Chooses the first option (and the first reason, when asked) of the decision on screen. */
async function decide(page: Page, view: Locator, title: string): Promise<void> {
  await expect(view.getByRole("heading", { name: title })).toBeVisible();
  await view.getByRole("radiogroup").locator("label").first().click();
  const reasons = view.getByRole("checkbox");
  if ((await reasons.count()) > 0) await reasons.first().check();
  await view.getByRole("button", { name: "Confirmar decisión" }).click();
  const dialog = page.getByRole("dialog", { name: "Confirma tu decisión" });
  await dialog.getByRole("button", { name: "Confirmar y continuar" }).click();
  await expect(view.getByRole("heading", { name: title })).toBeHidden();
}

/**
 * Plays the sample case of the simulated backend from its introduction to the outcome, with the
 * first option of each decision (no event on that path).
 */
export async function playCase(page: Page, view: Locator): Promise<void> {
  await page.goto("/case");
  await view.getByRole("button", { name: "Comenzar caso" }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/case/simulator");
  await decide(page, view, "Qué datos pedir");
  await decide(page, view, "Quién revisa los rechazos");
  await expect(page).toHaveURL((url) => url.pathname === "/case/outcome");
}

/** A participant at the outcome: a new session, its pretest sent and the sample case played. */
export async function reachOutcome(page: Page, view: Locator): Promise<void> {
  await startSession(page, view);
  await completePretest(page, view);
  await playCase(page, view);
}

/** Answers every question of a final evaluation on screen with its first alternative. */
export async function answerFinalEvaluation(view: Locator, finishLabel: string): Promise<void> {
  for (let question = 0; question < 20; question++) {
    await view.getByRole("radiogroup").locator("label").first().click();
    await expect(view.getByRole("radio").first()).toBeChecked();
    const finish = view.getByRole("button", { name: finishLabel });
    if (await finish.isVisible()) {
      await finish.click();
      return;
    }
    await view.getByRole("button", { name: /Siguiente (pregunta|situación)/ }).click();
  }
}

/**
 * From the outcome to the summary: the postest, the transfer (with its confirmation window) and
 * the causal evaluation, each with its first alternatives.
 */
export async function completeFinalEvaluations(page: Page, view: Locator): Promise<void> {
  await page.goto("/posttest");
  await answerFinalEvaluation(view, "Finalizar postest");
  await expectPath(page, "/transfer");
  await answerFinalEvaluation(view, "Finalizar evaluación");
  await page.getByRole("dialog", { name: "¿Finalizar la evaluación?" }).getByRole("button", { name: "Confirmar envío" }).click();
  await expectPath(page, "/causal");
  await answerFinalEvaluation(view, "Finalizar evaluación");
  await expectPath(page, "/summary");
}
