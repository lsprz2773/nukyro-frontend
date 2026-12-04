import { expect, test } from "./fixtures";
import { answerFinalEvaluation, reachOutcome } from "./support/journey";

test.describe("transfer and causal understanding", () => {
  test("answers the situations with alternatives, then the causal evaluation, and reaches the summary", async ({
    page,
    view,
  }) => {
    await reachOutcome(page, view);
    await page.goto("/transfer");
    await expect(page).toHaveURL(/\/posttest$/);
    await answerFinalEvaluation(view, "Finalizar postest");
    await expect(page).toHaveURL(/\/transfer$/);

    await expect(view.getByText("SITUACIÓN 1 DE 1")).toBeVisible();
    await expect(view.getByRole("textbox")).toHaveCount(0);
    await view.getByRole("radiogroup").locator("label").first().click();
    await view.getByRole("button", { name: "Finalizar evaluación" }).click();
    const dialog = page.getByRole("dialog", { name: "¿Finalizar la evaluación?" });
    await expect(dialog).toContainText("1 de 1 situaciones respondidas");
    await dialog.getByRole("button", { name: "Confirmar envío" }).click();

    await expect(page).toHaveURL(/\/causal$/);
    await expect(view.getByText(/Relaciona/).first()).toBeVisible();
    await answerFinalEvaluation(view, "Finalizar evaluación");
    await expect(page).toHaveURL(/\/summary$/);

    // Every evaluation is sent: the welcome view offers the summary.
    await page.goto("/");
    await expect(view.getByRole("link", { name: "Consultar mi resumen" })).toHaveAttribute("href", "/summary");
  });

  test("previews the pending situations window and opens the first one", async ({ page, view }) => {
    await page.goto("/transfer?state=pending");
    const dialog = page.getByRole("dialog", { name: "Tienes situaciones pendientes" });
    await expect(dialog).toBeFocused();
    await expect(dialog).toContainText("3 de 5 situaciones respondidas");
    await dialog.getByRole("button", { name: "Revisar pendientes" }).click();
    await expect(dialog).toBeHidden();
    await expect(view.getByText("SITUACIÓN 3 DE 5")).toBeVisible();
  });
});
