import { expect, test } from "./fixtures";
import { startSession } from "./support/journey";

test.describe("pretest · with the backend", () => {
  test("without a session it starts from the instructions", async ({ page }) => {
    await page.goto("/pretest");
    await expect(page).toHaveURL(/\/instructions$/);
  });

  test("cannot skip an unanswered question", async ({ page, view }) => {
    await startSession(page, view);
    await expect(
      view.getByRole("button", { name: /Elige una opción|Siguiente pregunta/ }),
    ).toBeDisabled();
  });

  test("saves each answer, resumes after a reload and sends", async ({ page, view }) => {
    await startSession(page, view);
    await view.getByRole("radiogroup").locator("label").first().click();
    await view.getByRole("button", { name: "Siguiente pregunta" }).click();
    await view.getByRole("radiogroup").locator("label").nth(1).click();
    await expect(view.getByRole("radio").nth(1)).toBeChecked();

    // The answers live in the backend: a reload resumes at the third question.
    await expect(async () => {
      await page.reload();
      await expect(view.getByText(/PREGUNTA 3 DE 5|Pregunta 3 de 5/)).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 20_000 });

    for (let i = 2; i < 5; i++) {
      await view.getByRole("radiogroup").locator("label").first().click();
      await view.getByRole("button", { name: i < 4 ? "Siguiente pregunta" : "Revisar respuestas" }).click();
    }
    await expect(view.getByRole("heading", { name: "Revisa tus respuestas" })).toBeVisible();
    await expect(view.getByText("5 de 5 respondidas")).toBeVisible();
    await view.getByRole("button", { name: "Enviar evaluación" }).click();
    await expect(view.getByRole("heading", { name: "Evaluación inicial enviada" })).toBeVisible();
    await expect(view.getByRole("link", { name: "Conocer el caso" })).toHaveAttribute("href", "/case");

    // Sent: it opens on the confirmation and the welcome view resumes at the case.
    await page.goto("/pretest");
    await expect(view.getByRole("heading", { name: "Evaluación inicial enviada" })).toBeVisible();
    await page.goto("/");
    await expect(view.getByRole("link", { name: "Reanudar" })).toHaveAttribute("href", "/case");
  });
});

test.describe("pretest · preview", () => {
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
