import "server-only";

import { apiRequest } from "./api";
import { ENDPOINTS } from "./contracts";

/**
 * Rights of the participant ("Mis datos"), with their own credentials:
 * - download (`GET /participants/me/data`) and erasure (`DELETE /participants/me/data`): only for a
 *   participant without an account. An account gets 403: its rights go through a request to the
 *   controller named in the privacy notice.
 * - opposition to the statistical use (`PUT /participants/me/statistics-opposition`): with or
 *   without an account. It cannot be undone and repeating it changes nothing.
 * All of them throw the `BackendError` of the backend (401 without a participant).
 */

/** The participant's history as the backend exports it (`exclude_from_stats` is all the views read). */
export interface MyDataExport {
  exclude_from_stats: boolean;
  acceptances: unknown[];
  sessions: unknown[];
  [field: string]: unknown;
}

/** Name the download gets, the same the backend gives. */
export const MY_DATA_FILENAME = "nukyro-data.json";

export async function exportMyData({ canWriteCookies }: { canWriteCookies: boolean }): Promise<MyDataExport> {
  return apiRequest<MyDataExport>(ENDPOINTS.myData, { canWriteCookies });
}

/** Erases the participant; the backend removes its cookie and the BFF follows (Server Actions only). */
export async function eraseMyData(): Promise<void> {
  await apiRequest<void>(ENDPOINTS.myData, { method: "DELETE", canWriteCookies: true });
}

export async function opposeStatistics(): Promise<void> {
  await apiRequest<void>(ENDPOINTS.statisticsOpposition, { method: "PUT", canWriteCookies: true });
}
