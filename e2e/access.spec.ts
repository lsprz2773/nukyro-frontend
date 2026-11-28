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

test.describe("access · register", () => {
  test("goes from the login to the register view and back", async ({ page, view }) => {
    await page.goto("/login");
    await view.getByRole("link", { name: "Crear cuenta" }).click();
    await expect(page).toHaveURL(/\/register$/);
    await expect(view.getByRole("heading", { name: "Crea tu cuenta" })).toBeVisible();
    await view.getByRole("link", { name: "Inicia sesión" }).click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("creates an account with the notice unchecked", async ({ page, view }) => {
    await page.goto("/register");
    await expect(view.getByRole("checkbox", { name: /He leído el/ })).not.toBeChecked();
    await view.getByLabel("Correo electrónico").fill("ana@correo.com");
    await view.getByLabel("Contraseña", { exact: true }).fill("suficiente");
    await view.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});

test.describe("access · register with the notice read", () => {
  test("marks the privacy notice and keeps it after a failed submit", async ({ page, view }) => {
    await page.goto("/register");
    const notice = view.getByRole("checkbox", { name: /He leído el/ });
    await notice.check();
    await expect(notice).toBeChecked();
    await view.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(view.getByText("Escribe tu correo electrónico.")).toBeVisible();
    await expect(notice).toBeChecked();
    await notice.uncheck();
    await expect(notice).not.toBeChecked();
  });
});
