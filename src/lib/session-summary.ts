import type { JourneyStatus } from "./server/contracts";

/**
 * What the views and the browser may know about the session. It never holds a token: it is the
 * only shape `/api/session` answers and the only one the views get.
 */
export type SessionSummary =
  /** No session cookies. */
  | { status: "anonymous" }
  /** "Continuar sin cuenta". */
  | { status: "guest"; journey: JourneyStatus }
  | { status: "user"; email: string; journey: JourneyStatus }
  /** The backend could not be asked. */
  | { status: "error" };
