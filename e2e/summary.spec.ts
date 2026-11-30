import { expect, test } from "./fixtures";
import { answerFinalEvaluation, completeFinalEvaluations, reachOutcome } from "./support/journey";

test.describe("summary", () => {
  test("shows the scores of the backend, answers the survey and it does not come back", async ({ page, view }) => {
    await reachOutcome(page, view);
    await completeFinalEvaluations(page, view);

    await expect(view.getByText("60 / 100")).toBeVisible();
    await expect(view.getByText("80 / 100")).toBeVisible();
    await expect(view.getByText("Cambio observado: +20 puntos porcentuales")).toBeVisible();
    await expect(view.getByText(/Ejemplo ilustrativo/)).toHaveCount(0);

    await view.getByRole("button", { name: /Responder encuesta/ }).click();
    const dialog = page.getByRole("dialog", { name: "¿Qué te pareció la experiencia?" });
    await expect(dialog).toBeFocused();
    await expect(dialog.getByRole("button", { name: "Enviar" })).toBeDisabled();
    await dialog.getByRole("radiogroup", { name: /útil te pareció la simulación/ }).locator("label").nth(3).click();
    await dialog.getByRole("button", { name: "Enviar" }).click();
    await expect(dialog).toBeHidden();
    await expect(view.getByText(/Gracias por responder la encuesta/)).toBeVisible();
    await expect(view.getByRole("button", { name: /Responder encuesta/ })).toBeHidden();
    await expect(view.getByRole("link", { name: "Volver al inicio" })).toBeFocused();

    await page.reload();
    await page.locator("html[data-hydrated=true]").waitFor({ state: "attached" });
    await expect(view.getByText("60 / 100")).toBeVisible();
    await expect(view.getByRole("button", { name: /Responder encuesta/ })).toHaveCount(0);
  });

  test("skipping the survey keeps the main action and it stays skipped after reloading", async ({ page, view }) => {
    await reachOutcome(page, view);
    await completeFinalEvaluations(page, view);

    // "Omitir" hides the survey at once; the Server Action remembers it in a cookie.
    const remembered = page.waitForResponse(
      (response) => response.request().method() === "POST" && new URL(response.url()).pathname === "/summary",
    );
    await view.getByRole("button", { name: /^Omitir/ }).click();
    await expect(view.getByRole("button", { name: /Responder encuesta/ })).toBeHidden();
    await expect(view.getByRole("link", { name: "Volver al inicio" })).toBeFocused();
    await remembered;

    await page.reload();
    await page.locator("html[data-hydrated=true]").waitFor({ state: "attached" });
    await expect(view.getByText("80 / 100")).toBeVisible();
    await expect(view.getByRole("button", { name: /Responder encuesta/ })).toHaveCount(0);
  });

  test("with a final evaluation pending, continues with the one that is missing", async ({ page, view }) => {
    await reachOutcome(page, view);
    await page.goto("/posttest");
    await answerFinalEvaluation(view, "Finalizar postest");
    await expect(page).toHaveURL(/\/transfer$/);

    await page.goto("/summary");
    await expect(view.getByText(/Tienes 2 evaluaciones pendientes/)).toBeVisible();
    await expect(view.getByText("Sin resultado").first()).toBeVisible();
    await expect(view.getByRole("button", { name: /Responder encuesta/ })).toHaveCount(0);
    const next = view.getByRole("link", { name: "Continuar evaluación" });
    await expect(next).toHaveAttribute("href", "/transfer");
    await next.click();
    await expect(page).toHaveURL(/\/transfer$/);
  });

  test("previews the available results with sample data, marked as such", async ({ page, view }) => {
    await page.goto("/summary?state=available");
    await expect(view.getByText("50 / 100")).toBeVisible();
    await expect(view.getByText(/Ejemplo ilustrativo/)).toBeVisible();
  });

  test("previews the pending evaluations state", async ({ page, view }) => {
    await page.goto("/summary?state=pending");
    await expect(view.getByText(/Tienes una evaluación pendiente/)).toBeVisible();
    await expect(view.getByRole("link", { name: "Continuar evaluación" })).toHaveAttribute("href", "/causal");
  });

  test("previews the pending comparison state", async ({ page, view }) => {
    await page.goto("/summary?state=comparison-pending");
    await expect(view.getByText("Sin resultado")).toBeVisible();
    await expect(view.getByText(/Comparación no disponible/)).toBeVisible();
  });
});
