import { expect, test } from "./fixtures";

test.describe("summary", () => {
  test("shows the available results and goes back home", async ({ page, view }) => {
    await page.goto("/summary");
    await expect(view.getByText("50 / 100")).toBeVisible();
    await view.getByRole("link", { name: "Volver al inicio" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("skipping the survey keeps the main action", async ({ page, view }) => {
    await page.goto("/summary");
    await view.getByRole("button", { name: /^Omitir/ }).click();
    await expect(view.getByRole("button", { name: /Responder encuesta/ })).toBeHidden();
    await expect(view.getByRole("link", { name: "Volver al inicio" })).toBeFocused();
  });

  test("previews the pending evaluations state", async ({ page, view }) => {
    await page.goto("/summary?state=pending");
    await expect(view.getByText(/Tienes una evaluación pendiente/)).toBeVisible();
    await expect(view.getByRole("link", { name: "Continuar evaluación" })).toHaveAttribute(
      "href",
      "/case/journey",
    );
  });

  test("previews the pending comparison state", async ({ page, view }) => {
    await page.goto("/summary?state=comparison-pending");
    await expect(view.getByText("Sin resultado")).toBeVisible();
    await expect(view.getByText(/Comparación no disponible/)).toBeVisible();
  });
});
