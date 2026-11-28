import { expect, test } from "./fixtures";

test.describe("case", () => {
  test("goes from the introduction to the simulator", async ({ page, view }) => {
    await page.goto("/case");
    await view.getByRole("link", { name: "Comenzar caso" }).click();
    await expect(page).toHaveURL(/\/case\/simulator$/);
  });

  test("opens the case context on desktop", async ({ page, view }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "the context panel exists on desktop");
    await page.goto("/case/simulator");
    await view.getByRole("button", { name: "Ver contexto completo" }).click();
    await expect(page.getByRole("dialog", { name: "Contexto del caso" })).toBeVisible();
  });
});
