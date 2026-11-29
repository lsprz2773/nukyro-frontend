import { test as base, type Locator } from "@playwright/test";

import { addParticipantSession } from "./support/session";

export { expect } from "@playwright/test";

interface Fixtures {
  /**
   * The layout on screen. Each view renders its desktop and its mobile design and CSS hides one,
   * so text queries must be scoped to the visible one.
   */
  view: Locator;
}

interface Options {
  /**
   * Session the browser starts with. The journey pages need one (src/proxy.ts), so by default the
   * tests start as a participant without an account; the access and session tests use
   * `test.use({ session: "none" })`.
   */
  session: "participant" | "none";
}

/**
 * `page.goto` waits until the page is hydrated (`html[data-hydrated=true]`), so no click lands
 * before React wires the controls.
 */
export const test = base.extend<Fixtures & Options>({
  session: ["participant", { option: true }],
  page: async ({ page, session }, runTest) => {
    if (session === "participant") await addParticipantSession(page.context());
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
