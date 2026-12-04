import { expect, test } from "./fixtures";
import { sessionCookies, uniqueEmail } from "./support/session";

// Built at runtime: sample values only, never real credentials.
const PASSWORD = "Aa1".repeat(4);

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

  test("continues without an account to the instructions, still without a session", async ({ page, view }) => {
    await page.goto("/login");
    await view.getByRole("button", { name: "Continuar sin cuenta" }).click();
    await expect(page).toHaveURL(/\/instructions$/);
    // The participant is born when the three documents are accepted there.
    expect(await sessionCookies(page.context())).toHaveLength(0);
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

  test("creates an account with a nickname", async ({ page, view }) => {
    await page.goto("/register");
    await view.getByLabel("Apodo").fill("Ana");
    await view.getByLabel("Correo electrónico").fill(uniqueEmail());
    await view.getByLabel("Contraseña", { exact: true }).fill(PASSWORD);
    await view.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(page).toHaveURL(/\/$/);
    expect(await sessionCookies(page.context())).toHaveLength(1);
  });

  test("reports an email that is already registered", async ({ page, view }) => {
    const email = uniqueEmail();
    const fill = async () => {
      await view.getByLabel("Apodo").fill("Ana");
      await view.getByLabel("Correo electrónico").fill(email);
      await view.getByLabel("Contraseña", { exact: true }).fill(PASSWORD);
      await view.getByRole("button", { name: "Crear cuenta" }).click();
    };
    await page.goto("/register");
    await fill();
    await expect(page).toHaveURL(/\/$/);

    // Same email again, from a browser without that session.
    await page.context().clearCookies();
    await page.goto("/register");
    await fill();
    await expect(view.getByText("Ya existe una cuenta con este correo. Inicia sesión.")).toBeVisible();
    await expect(view.getByLabel("Correo electrónico")).toBeFocused();
  });

  test("asks for the nickname first and keeps the typed values after a failed submit", async ({ page, view }) => {
    await page.goto("/register");
    await view.getByLabel("Correo electrónico").fill("ana@correo.com");
    await view.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(view.getByText("Escribe cómo quieres que te llamemos.")).toBeVisible();
    await expect(view.getByLabel("Apodo")).toBeFocused();
    await expect(view.getByLabel("Correo electrónico")).toHaveValue("ana@correo.com");
  });
});

test.describe("access · password reset", () => {
  test("asks for a code by email and signs in with the new password", async ({ page, view }) => {
    const email = uniqueEmail();
    await page.goto("/register");
    await view.getByLabel("Apodo").fill("Ana");
    await view.getByLabel("Correo electrónico").fill(email);
    await view.getByLabel("Contraseña", { exact: true }).fill(PASSWORD);
    await view.getByRole("button", { name: "Crear cuenta" }).click();
    await expect(page).toHaveURL(/\/$/);
    await page.context().clearCookies();

    await page.goto("/login");
    await view.getByRole("link", { name: "¿Olvidaste tu contraseña?" }).click();
    await expect(page).toHaveURL(/\/forgot-password$/);
    await expect(view.getByRole("heading", { name: "Recupera tu contraseña" })).toBeVisible();
    await view.getByLabel("Correo electrónico").fill(email);
    await view.getByRole("button", { name: "Enviar código" }).click();
    await expect(view.getByText(/te enviamos un código para crear una contraseña nueva/)).toBeVisible();

    const next = "Bb2".repeat(4);
    await view.getByLabel("Código de verificación").fill("111111");
    await view.getByLabel("Contraseña nueva", { exact: true }).fill(next);
    await view.getByRole("button", { name: "Cambiar contraseña" }).click();
    await expect(view.getByText("El código no es correcto. Revísalo en tu correo.")).toBeVisible();
    // The simulated provider always accepts this code (MOCK_RESET_CODE).
    await view.getByLabel("Código de verificación").fill("000000");
    await view.getByRole("button", { name: "Cambiar contraseña" }).click();
    await expect(page).toHaveURL(/\/login\?notice=password-reset$/);
    await expect(view.getByText("Tu contraseña cambió. Inicia sesión con la nueva.")).toBeVisible();

    await view.getByLabel("Correo electrónico").fill(email);
    await view.getByLabel("Contraseña", { exact: true }).fill(next);
    await view.getByRole("button", { name: "Iniciar sesión" }).click();
    await expect(page).toHaveURL(/\/$/);
  });
});
