import { expect, test } from "./fixtures";

test.describe("pretest", () => {
  test("cannot skip an unanswered question", async ({ page, view }) => {
    await page.goto("/pretest");
    await expect(
      view.getByRole("button", { name: /Elige una opción|Siguiente pregunta/ }),
    ).toBeDisabled();
  });
});
