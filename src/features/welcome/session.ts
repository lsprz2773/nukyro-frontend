/**
 * Session states of the welcome view (Figma "01 · Bienvenida — Estados de sesión").
 *
 * - `none`: no session in this browser ("Sin sesión").
 * - `in-progress`: a session can be resumed ("Sesión en curso").
 * - `finished`: a finished experience can be reviewed ("Experiencia terminada").
 * - `checking`: looking for a session ("Comprobando sesión").
 * - `error`: the check failed ("Error de comprobación").
 * - `confirm-new`: "Sesión en curso" with the "¿Comenzar una nueva sesión?" window open.
 *
 * The state comes from "mi sesión" of the backend (`welcomeStateOf`), or from `?state=` when the
 * preview is on.
 */
import type { SessionSummary } from "@/lib/session-summary";

export const WELCOME_STATES = [
  "none",
  "in-progress",
  "finished",
  "checking",
  "error",
  "confirm-new",
] as const;

export type WelcomeState = (typeof WELCOME_STATES)[number];

/** Session block state (the dialog is drawn on top of `in-progress`). */
export type SessionBlock = Exclude<WelcomeState, "confirm-new">;

export function sessionBlockOf(state: WelcomeState): SessionBlock {
  return state === "confirm-new" ? "in-progress" : state;
}

/** Welcome state of a session: where its journey is, or `error` when it could not be checked. */
export function welcomeStateOf(session: SessionSummary): WelcomeState {
  switch (session.status) {
    case "anonymous":
      return "none";
    case "error":
      return "error";
    default:
      if (session.journey === "in-progress") return "in-progress";
      if (session.journey === "finished") return "finished";
      return "none";
  }
}

/** How long the simulated check of the preview lasts after "Reintentar". */
export const SIMULATED_CHECK_MS = 1200;
