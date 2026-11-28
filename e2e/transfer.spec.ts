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
});
