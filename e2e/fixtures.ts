import { test as base, type Locator } from "@playwright/test";

export { expect } from "@playwright/test";

interface Fixtures {
  /**
   * The layout on screen. Each view renders its desktop and its mobile design and CSS hides one,
   * so text queries must be scoped to the visible one.
   */
  view: Locator;
}

/**
 * `page.goto` waits until the page is hydrated (`html[data-hydrated=true]`), so no click lands
 * before React wires the controls.
 */
export const test = base.extend<Fixtures>({
  page: async ({ page }, runTest) => {
    const goto = page.goto.bind(page);
    page.goto = async (url, options) => {
      const response = await goto(url, options);
      await page
        .locator("html[data-hydrated=true]")
        .waitFor({ state: "attached", timeout: 15_000 });
      return response;
    };
    await runTest(page);
  },
  view: async ({ page }, provide) => {
    await provide(page.locator("[data-layout]").filter({ visible: true }));
  },
});
