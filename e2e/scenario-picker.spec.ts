import { expect, test } from "./fixtures";

test.use({ session: "none" });

test("elige una práctica publicada y mantiene su foto en el pretest", async ({ page, view }) => {
  test.skip(process.env.MOCK_MULTIPLE_SCENARIOS !== "true", "Requiere el mock con varios casos.");
  await page.goto("/instructions");
  await expect(view.locator('img[src*="activity-start.webp"]')).toBeVisible();
  const picker = view.getByRole("group", { name: "Elige un caso" });
  await expect(picker.getByRole("radio").first()).toHaveAccessibleName(/Sistema de asignación de becas/);
  await expect(picker.getByRole("radio").nth(1)).toHaveAccessibleName(/Acceso al portal de talleres/);
  await view.getByRole("button", { name: "Continuar al pretest" }).click();
  await expect(view.getByText("Elige un caso para continuar.")).toBeVisible();
  await picker.getByRole("radio", { name: /Acceso al portal de talleres/ }).check();
  const photo = view.locator('img[src*="case-accessibility.webp"]');
  await expect(photo).toBeVisible();
  await view.getByRole("checkbox", { name: "Tengo 18 años o más." }).check();
  await view.getByRole("checkbox", { name: /He leído y acepto el Aviso de privacidad/ }).check();
  await view.getByRole("checkbox", { name: /Acepto los Términos y condiciones/ }).check();
  await view.getByRole("button", { name: "Continuar al pretest" }).click();
  await expect(page).toHaveURL(/\/pretest$/);
  await expect(view.getByText(/Acceso al portal de talleres/)).toBeVisible();
  await expect(photo).toBeVisible();
  await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});
