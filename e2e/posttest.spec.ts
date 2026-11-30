import { expect, test } from "./fixtures";
import { reachOutcome, startSession } from "./support/journey";

test.describe("posttest", () => {
  test("waits for the outcome of the case", async ({ page, view }) => {
    await startSession(page, view);
    await page.goto("/posttest");
    await expect(page).toHaveURL(/\/pretest$/);
  });

  test("cannot skip a question, saves the answers and reaches the transfer evaluation", async ({ page, view }) => {
    await reachOutcome(page, view);
    await page.goto("/posttest");
    await expect(view.getByRole("button", { name: /Elige una opción|Siguiente pregunta/ })).toBeDisabled();
    await view.getByRole("radiogroup").locator("label").first().click();

    // The answer lives in the backend: a reload resumes at the second question.
    await expect(async () => {
      await page.reload();
      await expect(view.getByText(/PREGUNTA 02/).first()).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 20_000 });

    await view.getByRole("radiogroup").locator("label").first().click();
    await view.getByRole("button", { name: "Finalizar postest" }).click();
    await expect(page).toHaveURL(/\/transfer$/);

    // Sent: the postest now leads to the transfer evaluation.
    await page.goto("/posttest");
    await expect(page).toHaveURL(/\/transfer$/);
  });
});
