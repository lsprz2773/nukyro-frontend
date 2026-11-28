import { expect, test } from "./fixtures";

test.describe("design system page", () => {
  test("shows the desktop rail or the mobile navigation tag", async ({ page }, testInfo) => {
    await page.goto("/design-system");
    const nav = page.getByRole("navigation", { name: "Navegación principal" });
    if (testInfo.project.name === "desktop") {
      await expect(nav).toContainText("Inicio");
      await expect(page.getByRole("heading", { name: "Sistema de diseño" })).toBeVisible();
    } else {
      await expect(nav).toContainText("Nukyro");
      await expect(nav).toContainText("Sistema de diseño");
    }
  });

  test("buttons respond to clicks", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "the counter only exists on desktop");
    await page.goto("/design-system");
    await page.getByRole("button", { name: "Comenzar" }).click();
    await expect(page.getByText("Clics: 1")).toBeVisible();
  });

  test("loads the brand fonts", async ({ page }) => {
    await page.goto("/design-system");
    const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    expect(family).toMatch(/Inter/);
  });
});
