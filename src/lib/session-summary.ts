/** Where the participant is in the experience (drives the welcome view). */
export type JourneyStatus = "not-started" | "in-progress" | "finished";

/**
 * What the views and the browser may know about the session. It never holds a token or the
 * participant secret: it is the only shape `/api/session` answers and the only one the views get.
 */
export type SessionSummary =
  /** No cookie: nobody has accepted the documents in this browser yet. */
  | { status: "anonymous" }
  /** "Continuar sin cuenta": a participant without an account, known by its cookie. */
  | { status: "participant"; journey: JourneyStatus }
  /**
   * Signed in. `hasParticipant` is `false` until the account accepts the three documents
   * (`POST /participants`).
   */
  | {
      status: "user";
      email: string;
      nickname: string;
      hasParticipant: boolean;
      journey: JourneyStatus;
    }
  /** The backend could not be asked. */
  | { status: "error" };
