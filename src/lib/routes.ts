/** App routes. Paths are in English; the UI copy is in Spanish. */
export const ROUTES = {
  welcome: "/",
  login: "/login",
  register: "/register",
  instructions: "/instructions",
  pretest: "/pretest",
  caseIntro: "/case",
  simulator: "/case/simulator",
  support: "/case/support",
  confirmDecision: "/case/confirm",
  outcome: "/case/outcome",
  journey: "/case/journey",
  posttest: "/posttest",
  transfer: "/transfer",
  summary: "/summary",
  designSystem: "/design-system",
} as const;

export type Route = (typeof ROUTES)[keyof typeof ROUTES];
