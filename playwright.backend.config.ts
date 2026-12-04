import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end test against the real backend in Docker (`npm run e2e:backend`). It is not part of
 * `npm run e2e`, which runs against the simulated backend. See docs/backend/bff-contract.md,
 * "Correr la app contra el backend local", and docs/backend/e2e-backend.md.
 *
 * - `E2E_BACKEND_CA`: path of the Caddy root certificate copied from the proxy container (required).
 * - `E2E_ISSUER_URL`: URL of the simulated identity issuer (`docker compose port issuer 8080`).
 * - `E2E_BACKEND_URL`: the backend's proxy, `https://localhost:8443` by default.
 *
 * The backend must have been started with `NUKYRO_ORIGIN=http://localhost:3000`, so Next runs on
 * that port. A dev server already running there is not reused: it could be the simulated one.
 */
const ORIGIN = "http://localhost:3000";

const ca = process.env.E2E_BACKEND_CA;
if (!ca) {
  throw new Error("Set E2E_BACKEND_CA to the Caddy root certificate of the backend (see docs/backend/e2e-backend.md).");
}

export default defineConfig({
  testDir: "./e2e-backend",
  // One journey at a time: the backend runs the whole scenario for each one.
  fullyParallel: false,
  workers: 1,
  timeout: 180_000,
  expect: { timeout: 20_000 },
  reporter: "list",
  use: {
    baseURL: ORIGIN,
    trace: "off",
    locale: "es-MX",
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE }
      : undefined,
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 1024 } } },
    { name: "mobile", use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
  webServer: {
    command: "npm run dev",
    url: ORIGIN,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      MOCK_BACKEND: "false",
      NUKYRO_PREVIEW_ENABLED: "false",
      BACKEND_URL: process.env.E2E_BACKEND_URL ?? "https://localhost:8443",
      NUKYRO_ORIGIN: ORIGIN,
      IDENTITY_PROVIDER: "dev-issuer",
      IDENTITY_ISSUER_URL: process.env.E2E_ISSUER_URL ?? "http://127.0.0.1:8080",
      NODE_EXTRA_CA_CERTS: ca,
      SESSION_COOKIE_NAME: "nukyro_session",
    },
  },
});
