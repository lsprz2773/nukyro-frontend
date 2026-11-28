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

  test("shows the full notice and goes back to the instructions", async ({ page, view }) => {
    await page.goto("/instructions");
    await view.getByRole("button", { name: "Consultar información completa" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("Contacto y ejercicio de derechos");
    await dialog.getByRole("button", { name: "Volver a instrucciones" }).click();
    await expect(dialog).toBeHidden();
  });

  test("opens with the notice in the preview state", async ({ page }) => {
    await page.goto("/instructions?state=notice");
    // The preview content streams in after the shell; wait until the window has the focus.
    await expect(page.getByRole("dialog")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});
