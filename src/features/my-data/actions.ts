"use server";

import { redirect } from "next/navigation";

import { isBackendError } from "@/lib/server/backend";
import { eraseMyData, opposeStatistics } from "@/lib/server/my-data";
import { clearParticipantCookie } from "@/lib/server/session";

import { DATA_ERASED_PATH } from "./content";

/**
 * Server Actions of "Mis datos". The backend checks who is asking with the participant's own
 * credentials; the BFF only passes them on.
 */

export type MyDataActionError =
  /** An account: its download and erasure go through a request to the controller. */
  | "account"
  /** No participant behind the cookie or token (it expired or was erased). */
  | "session_expired"
  /** The backend did not answer. */
  | "unavailable";

export interface MyDataActionResult {
  ok: boolean;
  error?: MyDataActionError;
}

function errorOf(error: unknown): MyDataActionResult {
  if (!isBackendError(error) || error.kind !== "http") return { ok: false, error: "unavailable" };
  if (error.status === 401) return { ok: false, error: "session_expired" };
  if (error.status === 403) return { ok: false, error: "account" };
  return { ok: false, error: "unavailable" };
}

/**
 * "Borrar mis datos" (after the confirmation window): erases the participant without an account
 * (`DELETE /participants/me/data`), removes its cookie and goes to the welcome view with a notice.
 * It cannot be undone.
 */
export async function eraseData(): Promise<MyDataActionResult> {
  try {
    await eraseMyData();
  } catch (error) {
    return errorOf(error);
  }
  // The backend already removed its cookie (and the BFF followed); this makes sure of it.
  await clearParticipantCookie();
  redirect(DATA_ERASED_PATH);
}

/** "Oponerme al uso estadístico" (`PUT /participants/me/statistics-opposition`). */
export async function opposeStatisticalUse(): Promise<MyDataActionResult> {
  try {
    await opposeStatistics();
    return { ok: true };
  } catch (error) {
    return errorOf(error);
  }
}
