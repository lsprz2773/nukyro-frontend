import { test as base } from "@playwright/test";

export { expect } from "@playwright/test";

/**
 * `page.goto` waits until the page is hydrated (`html[data-hydrated=true]`), so no click lands
 * before React wires the controls.
 */
export const test = base.extend({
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
});
