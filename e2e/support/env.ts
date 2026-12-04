/**
 * Environment of the e2e tests. The state preview (`?state=`) is on so every variant can be opened,
 * and the simulated backend answers the BFF (no backend repo needed).
 */
export const E2E_ORIGIN = "http://localhost:3000";

export const E2E_SESSION_COOKIE = "nukyro_session";

export const E2E_SERVER_ENV = {
  NUKYRO_PREVIEW_ENABLED: "true",
  NUKYO_PLAYGROUND_ENABLED: "true",
  MOCK_BACKEND: "true",
  MOCK_MULTIPLE_SCENARIOS: process.env.MOCK_MULTIPLE_SCENARIOS ?? "false",
  SESSION_COOKIE_NAME: E2E_SESSION_COOKIE,
};
