import { expect, test } from "./fixtures";

test.describe("pretest", () => {
  test("cannot skip an unanswered question", async ({ page, view }) => {
    await page.goto("/pretest");
    await expect(
      view.getByRole("button", { name: /Elige una opción|Siguiente pregunta/ }),
    ).toBeDisabled();
  });

  test("answers the five questions, reviews and sends", async ({ page, view }) => {
    await page.goto("/pretest");
    for (let i = 0; i < 5; i++) {
      await view.getByRole("radiogroup").locator("label").first().click();
      await expect(view.getByRole("radio").first()).toBeChecked();
      const next = view.getByRole("button", {
        name: i < 4 ? "Siguiente pregunta" : "Revisar respuestas",
      });
      await next.click();
    }
    await expect(view.getByRole("heading", { name: "Revisa tus respuestas" })).toBeVisible();
    await view.getByRole("button", { name: "Enviar evaluación" }).click();
    await expect(view.getByRole("heading", { name: "Evaluación inicial enviada" })).toBeVisible();
    await expect(view.getByRole("link", { name: "Conocer el caso" })).toHaveAttribute("href", "/case");
  });

  test("the review edits an answer", async ({ page, view }) => {
    await page.goto("/pretest?state=review");
    await view.getByRole("button", { name: "Editar la respuesta 3" }).click();
    await expect(view.getByText("¿Qué permite examinar la equidad de un sistema?").first()).toBeVisible();
  });

  test("a failed send can be retried", async ({ page, view }) => {
    await page.goto("/pretest?state=error");
    await view.getByRole("button", { name: "Reintentar envío" }).click();
    await expect(view.getByRole("heading", { name: "Evaluación inicial enviada" })).toBeVisible();
  });
});
