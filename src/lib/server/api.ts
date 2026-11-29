import "server-only";

import { backendCall, isUnauthorized, type BackendRequestOptions } from "./backend";
import { applyParticipantCookie, clearIdentityCookie, clearParticipantCookie, readCredentials } from "./session";

/**
 * Calls to the backend on behalf of whoever is in this browser: the account (identity token) or
 * the participant without an account (participant cookie). The Server Actions, Route Handlers and
 * views of the app use this instead of ./backend.ts.
 */

export interface ApiRequestOptions extends Omit<BackendRequestOptions, "token" | "participant"> {
  /**
   * `true` in Server Actions and Route Handlers, which can write cookies: the participant cookie
   * follows the backend's, and a refused credential is removed. `false` during a render, which
   * cannot: the cookies stay as they are.
   */
  canWriteCookies: boolean;
}

export async function apiRequest<T>(path: string, { canWriteCookies, ...options }: ApiRequestOptions): Promise<T> {
  const credentials = await readCredentials();
  try {
    const { data, participant } = await backendCall<T>(path, { ...options, ...credentials });
    if (canWriteCookies) await applyParticipantCookie(participant);
    return data;
  } catch (error) {
    if (canWriteCookies && isUnauthorized(error)) {
      // The backend refused the credential it got: the token wins over the cookie, so only that
      // one is removed. The identity token expires in an hour and cannot be renewed.
      if (credentials.token) await clearIdentityCookie();
      else if (credentials.participant) await clearParticipantCookie();
    }
    throw error;
  }
}
