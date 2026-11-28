import { defineConfig, devices } from "@playwright/test";
import { E2E_ORIGIN, E2E_SERVER_ENV } from "./e2e/support/env";

/**
 * The e2e tests run against the dev server. There is no backend yet: every view uses sample
 * content. `PLAYWRIGHT_CHROMIUM_EXECUTABLE` lets you reuse a Chromium already installed.
 *
 * Two projects: desktop (1440 wide, like the Figma desktop frames) and mobile (390 × 844, like
 * the Figma mobile frames).
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  timeout: 60_000,
  // The dev server compiles each route the first time it is visited.
  expect: { timeout: 15_000 },
  reporter: "list",
  use: {
    baseURL: E2E_ORIGIN,
    trace: "off",
    locale: "es-MX",
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
      : undefined,
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 1024 } },
    },
    {
      name: "mobile",
      use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 }, hasTouch: true },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: E2E_ORIGIN,
    reuseExistingServer: true,
    timeout: 120_000,
    env: E2E_SERVER_ENV,
  },
});
