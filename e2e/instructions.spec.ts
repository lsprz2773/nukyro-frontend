import { expect, test } from "./fixtures";

test.describe("instructions", () => {
  test("comes from the welcome view and leads to the pretest", async ({ page, view }) => {
    await page.goto("/");
    await view.getByRole("link", { name: "Comenzar" }).click();
    await expect(page).toHaveURL(/\/instructions$/);
    await expect(view.getByRole("heading", { name: "El recorrido, en breve" })).toBeVisible();
    await expect(view.getByRole("link", { name: "Continuar al pretest" })).toHaveAttribute(
      "href",
      "/pretest",
    );
  });
});
