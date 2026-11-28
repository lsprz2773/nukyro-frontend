import { expect, test } from "./fixtures";

test.describe("case", () => {
  test("goes from the introduction to the simulator", async ({ page, view }) => {
    await page.goto("/case");
    await view.getByRole("link", { name: "Comenzar caso" }).click();
    await expect(page).toHaveURL(/\/case\/simulator$/);
  });
});
