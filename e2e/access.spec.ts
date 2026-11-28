import { expect, test } from "./fixtures";

test.describe("access · login", () => {
  test("shows the login form with Nukyo's tip", async ({ page, view }) => {
    await page.goto("/login");
    await expect(view.getByRole("heading", { name: "Inicia sesión" })).toBeVisible();
    await expect(view.getByText("Usa el correo con el que creaste tu cuenta.")).toBeVisible();
    await expect(view.getByRole("img", { name: "Nukyo" })).toBeVisible();
  });

  test("validates the fields and then enters the app", async ({ page, view }) => {
    await page.goto("/login");
    await view.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(view.getByText("Escribe tu correo electrónico.")).toBeVisible();
    await view.getByLabel("Correo electrónico").fill("ana@correo.com");
    await view.getByLabel("Contraseña", { exact: true }).fill("secreta");
    await view.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("continues without an account", async ({ page, view }) => {
    await page.goto("/login");
    await view.getByRole("link", { name: "Continuar sin cuenta" }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});
