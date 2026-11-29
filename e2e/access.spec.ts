import { expect, test } from "./fixtures";
import { sessionCookies, uniqueEmail } from "./support/session";

// Built at runtime: sample values only, never real credentials.
const PASSWORD = "a".repeat(10);

test.use({ session: "none" });

test.describe("access · login", () => {
  test("shows the login form with Nukyo's tip", async ({ page, view }) => {
    await page.goto("/login");
    await expect(view.getByRole("heading", { name: "Inicia sesión" })).toBeVisible();
    await expect(view.getByText("Usa el correo con el que creaste tu cuenta.")).toBeVisible();
    await expect(view.getByRole("img", { name: "Nukyo" })).toBeVisible();
  });

  test("validates the fields and then reports wrong credentials", async ({ page, view }) => {
    await page.goto("/login");
    await view.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(view.getByText("Escribe tu correo electrónico.")).toBeVisible();
    await view.getByLabel("Correo electrónico").fill(uniqueEmail());
    await view.getByLabel("Contraseña", { exact: true }).fill(PASSWORD);
    await view.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(view.getByText("El correo o la contraseña no son correctos.")).toBeVisible();
    await expect(view.getByLabel("Contraseña", { exact: true })).toBeFocused();
    await expect(page).toHaveURL(/\/login$/);
  });

  test("continues without an account with a guest session", async ({ page, view }) => {
    await page.goto("/login");
    await view.getByRole("button", { name: "Continuar sin cuenta" }).click();
    await expect(page).toHaveURL(/\/$/);
    expect(await sessionCookies(page.context())).toHaveLength(2);
    await page.goto("/instructions");
    await expect(page).toHaveURL(/\/instructions$/);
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
    await view.getByLabel("Correo electrónico").fill(uniqueEmail());
    await view.getByLabel("Contraseña", { exact: true }).fill(PASSWORD);
    await view.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(page).toHaveURL(/\/$/);
    expect(await sessionCookies(page.context())).toHaveLength(2);
  });

  test("reports an email that is already registered", async ({ page, view }) => {
    const email = uniqueEmail();
    await page.goto("/register");
    await view.getByLabel("Correo electrónico").fill(email);
    await view.getByLabel("Contraseña", { exact: true }).fill(PASSWORD);
    await view.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(page).toHaveURL(/\/$/);

    // Same email again, from a browser without that session.
    await page.context().clearCookies();
    await page.goto("/register");
    await view.getByLabel("Correo electrónico").fill(email);
    await view.getByLabel("Contraseña", { exact: true }).fill(PASSWORD);
    await view.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(view.getByText("Ya existe una cuenta con este correo. Inicia sesión.")).toBeVisible();
    await expect(view.getByLabel("Correo electrónico")).toBeFocused();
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
