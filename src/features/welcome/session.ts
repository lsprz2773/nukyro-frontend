/**
 * Session states of the welcome view (Figma "01 · Bienvenida — Estados de sesión").
 *
 * - `none`: no session in this browser ("Sin sesión").
 * - `in-progress`: a session can be resumed ("Sesión en curso").
 * - `finished`: a finished experience can be reviewed ("Experiencia terminada").
 * - `checking`: looking for a session ("Comprobando sesión").
 * - `error`: the check failed ("Error de comprobación").
 *
 * TODO(backend): the real state comes from the session API; until then it is `none`, or the one
 * asked for with `?state=` when the preview is on.
 */
export const WELCOME_STATES = [
  "none",
  "in-progress",
  "finished",
  "checking",
  "error",
] as const;

export type WelcomeState = (typeof WELCOME_STATES)[number];

/** Session block state. */
export type SessionBlock = WelcomeState;

export function sessionBlockOf(state: WelcomeState): SessionBlock {
  return state;
}

/** How long the simulated check lasts after "Reintentar" (no backend yet). */
export const SIMULATED_CHECK_MS = 1200;
