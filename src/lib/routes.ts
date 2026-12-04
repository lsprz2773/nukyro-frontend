/** App routes. Paths are in English; the UI copy is in Spanish. */
export const ROUTES = {
  welcome: "/",
  login: "/login",
  register: "/register",
  confirmAccount: "/register/confirm",
  forgotPassword: "/forgot-password",
  instructions: "/instructions",
  pretest: "/pretest",
  caseIntro: "/case",
  simulator: "/case/simulator",
  outcome: "/case/outcome",
  journey: "/case/journey",
  posttest: "/posttest",
  transfer: "/transfer",
  causal: "/causal",
  summary: "/summary",
  myData: "/my-data",
  designSystem: "/design-system",
} as const;

export type Route = (typeof ROUTES)[keyof typeof ROUTES];
