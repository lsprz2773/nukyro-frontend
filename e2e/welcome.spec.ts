import { expect, test } from "./fixtures";

test.describe("welcome · session states", () => {
  test("without a session it starts with the instructions", async ({ page, view }) => {
    await page.goto("/");
    await expect(view.getByText("Comienza una nueva experiencia.")).toBeVisible();
    await expect(view.getByRole("link", { name: "Comenzar" })).toHaveAttribute(
      "href",
      "/instructions",
    );
  });

  test("a session in progress can be resumed", async ({ page, view }) => {
    await page.goto("/?state=in-progress");
    await expect(view.getByText("Encontramos una sesión en curso.")).toBeVisible();
    await expect(view.getByRole("link", { name: "Reanudar" })).toBeVisible();
  });

  test("a finished experience leads to the summary", async ({ page, view }) => {
    await page.goto("/?state=finished");
    await expect(view.getByRole("link", { name: "Consultar mi resumen" })).toHaveAttribute(
      "href",
      "/summary",
    );
  });

  test("checking disables the action", async ({ page, view }) => {
    await page.goto("/?state=checking");
    await expect(view.getByRole("button", { name: "Comprobando…" })).toBeDisabled();
  });

  test("a failed check can be retried", async ({ page, view }) => {
    await page.goto("/?state=error");
    await view.getByRole("button", { name: "Reintentar" }).click();
    await expect(view.getByText("Encontramos una sesión en curso.")).toBeVisible();
  });

  test("starting a new session asks for confirmation", async ({ page, view }) => {
    await page.goto("/?state=in-progress");
    await view.getByRole("button", { name: "Comenzar nueva sesión" }).click();
    const dialog = page.getByRole("dialog", { name: "¿Comenzar una nueva sesión?" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await page.goto("/?state=confirm-new");
    await page.getByRole("dialog").getByRole("link", { name: "Continuar" }).click();
    await expect(page).toHaveURL(/\/instructions\?new=1$/);
  });

  test("the preview ignores unknown states", async ({ page, view }) => {
    await page.goto("/?state=nope");
    await expect(view.getByText("Comienza una nueva experiencia.")).toBeVisible();
  });
});
