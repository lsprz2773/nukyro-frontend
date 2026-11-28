import { expect, test } from "./fixtures";

test.describe("posttest", () => {
  test("cannot skip an unanswered question", async ({ page, view }) => {
    await page.goto("/posttest");
    await expect(
      view.getByRole("button", { name: /Elige una opción|Siguiente pregunta/ }),
    ).toBeDisabled();
  });

  test("answers the questions and reaches the transfer evaluation", async ({ page, view }) => {
    await page.goto("/posttest");
    for (let i = 0; i < 4; i++) {
      await view.getByRole("radiogroup").locator("label").first().click();
      await expect(view.getByRole("radio").first()).toBeChecked();
      await view.getByRole("button", { name: i < 3 ? "Siguiente pregunta" : "Finalizar postest" }).click();
    }
    await expect(page).toHaveURL(/\/transfer$/);
  });
});
