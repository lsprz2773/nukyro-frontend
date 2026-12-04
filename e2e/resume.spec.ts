import { expect, test } from "./fixtures";
import { answerFinalEvaluation, reachOutcome } from "./support/journey";

test.describe("resume after the outcome", () => {
  test("goes straight to the final evaluation still pending", async ({ page, view }) => {
    await reachOutcome(page, view);

    await page.goto("/");
    const resume = view.getByRole("link", { name: "Reanudar" });
    await expect(resume).toHaveAttribute("href", "/posttest");
    await resume.click();
    await expect(page).toHaveURL(/\/posttest$/);
    await answerFinalEvaluation(view, "Finalizar postest");
    await expect(page).toHaveURL(/\/transfer$/);

    await page.goto("/");
    await expect(view.getByRole("link", { name: "Reanudar" })).toHaveAttribute("href", "/transfer");
    // A stage the session already left redirects there too.
    await page.goto("/case/simulator");
    await expect(page).toHaveURL(/\/transfer$/);
  });
});
