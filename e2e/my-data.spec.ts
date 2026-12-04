import { readFile } from "node:fs/promises";

import { expect, test } from "./fixtures";
import { openAccountMenu, sessionCookies } from "./support/session";

test.describe("my data · participant without an account", () => {
  test("opens from the account menu and downloads the data as a JSON file", async ({ page, view }) => {
    await page.goto("/");
    await openAccountMenu(page);
    await page.getByRole("link", { name: "Mis datos" }).filter({ visible: true }).click();
    await expect(page).toHaveURL(/\/my-data$/);

    const download = page.waitForEvent("download");
    await view.getByRole("button", { name: "Descargar mis datos" }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe("nukyro-data.json");
    const data = JSON.parse(await readFile(await file.path(), "utf8"));
    expect(data).toMatchObject({ exclude_from_stats: false });
    await expect(view.getByText(/el archivo nukyro-data.json se descargó/)).toBeVisible();
  });

  test("opposes the statistical use after confirming, and it stays recorded", async ({ page, view }) => {
    await page.goto("/my-data");
    await view.getByRole("button", { name: "Oponerme al uso estadístico" }).click();
    const dialog = page.getByRole("dialog", { name: "¿Oponerte al uso estadístico?" });
    await expect(dialog).toBeFocused();
    await dialog.getByRole("button", { name: "Sí, oponerme" }).click();
    await expect(dialog).toBeHidden();
    await expect(view.getByText(/Te opusiste al uso estadístico/)).toBeVisible();

    await page.reload();
    await page.locator("html[data-hydrated=true]").waitFor({ state: "attached" });
    await expect(view.getByText(/Te opusiste al uso estadístico/)).toBeVisible();
    await expect(view.getByRole("button", { name: "Oponerme al uso estadístico" })).toHaveCount(0);
  });

  test("erases the data after a clear confirmation and starts over", async ({ page, view }) => {
    await page.goto("/my-data");
    await view.getByRole("button", { name: "Borrar mis datos" }).click();
    const dialog = page.getByRole("dialog", { name: "¿Borrar todos tus datos?" });
    await expect(dialog).toContainText("Esta acción no se puede deshacer.");
    await dialog.getByRole("button", { name: "Cancelar" }).click();
    await expect(dialog).toBeHidden();

    await view.getByRole("button", { name: "Borrar mis datos" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Borrar definitivamente" }).click();
    await expect(page).toHaveURL((url) => url.pathname === "/" && url.search === "?notice=data-erased");
    await expect(view.getByText(/Borramos tus datos y la sesión de este navegador/)).toBeVisible();
    await expect(view.getByText("Comienza una nueva experiencia.")).toBeVisible();
    await expect.poll(async () => (await sessionCookies(page.context())).length).toBe(0);

    await page.goto("/my-data");
    await expect(page).toHaveURL(/\/login\?next=%2Fmy-data$/);
  });
});
