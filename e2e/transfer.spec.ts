import { expect, test } from "./fixtures";

test.describe("transfer", () => {
  test("answers a situation and moves to the next one", async ({ page, view }) => {
    await page.goto("/transfer");
    await expect(view.getByText("SITUACIÓN 1 DE 5")).toBeVisible();
    await view.getByRole("textbox").fill("Acordar con el proveedor qué datos necesita.");
    await view.getByRole("button", { name: "Siguiente situación" }).click();
    await expect(view.getByText("SITUACIÓN 2 DE 5")).toBeVisible();
    await expect(view.getByRole("button", { name: /Situación 01.*Respondida/ })).toBeVisible();
  });

  test("previews the pending situations window and opens the first one", async ({ page, view }) => {
    await page.goto("/transfer?state=pending");
    const dialog = page.getByRole("dialog", { name: "Tienes situaciones pendientes" });
    await expect(dialog).toBeFocused();
    await expect(dialog).toContainText("3 de 5 situaciones respondidas");
    await dialog.getByRole("button", { name: "Revisar pendientes" }).click();
    await expect(dialog).toBeHidden();
    await expect(view.getByText("SITUACIÓN 3 DE 5")).toBeVisible();
  });

  test("answers every situation, confirms the send and reaches the summary", async ({ page, view }) => {
    await page.goto("/transfer");
    for (let i = 0; i < 5; i++) {
      await view.getByRole("textbox").fill(`Respuesta ${i + 1}`);
      await view.getByRole("button", { name: i < 4 ? "Siguiente situación" : "Finalizar evaluación" }).click();
    }
    const dialog = page.getByRole("dialog", { name: "¿Finalizar la evaluación?" });
    await expect(dialog).toContainText("5 de 5 situaciones respondidas");
    await dialog.getByRole("button", { name: "Confirmar envío" }).click();
    await expect(page).toHaveURL(/\/summary$/);
  });
});
