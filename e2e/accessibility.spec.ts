import { expect, test } from "./fixtures";

test.describe("accessibility", () => {
  test("the first Tab shows the skip link and it moves to the content", async ({ page }) => {
    await page.goto("/instructions");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Saltar al contenido" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page.locator("main:visible")).toBeFocused();
  });

  test("the stored animation preference applies before the page paints", async ({ page }) => {
    await page.addInitScript(() => window.localStorage.setItem("nukyro-motion", "none"));
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "none");
  });

  test("the OS setting reduces motion by default", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
  });
});
