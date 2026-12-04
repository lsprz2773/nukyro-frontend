import { defineConfig } from "@playwright/test";

import base from "./playwright.config";

/** Auditoría WCAG 2.2 AA (a11y/audit.spec.ts), en escritorio y móvil, con el backend simulado. */
export default defineConfig({
  ...base,
  testDir: "./a11y",
  fullyParallel: false,
  workers: 2,
  timeout: 120_000,
});
