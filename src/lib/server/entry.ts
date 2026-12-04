import "server-only";

import type { NoticeContent, NoticeDocument } from "@/lib/notice";

import { backendRequest } from "./backend";
import { ENDPOINTS, type EntryResponse } from "./contracts";

/**
 * `GET /entry`: the documents in force, the controller data of the privacy notice and the
 * published scenarios. It is public (no cookie or token), so it is asked without credentials.
 */
export async function getEntry(): Promise<EntryResponse> {
  return backendRequest<EntryResponse>(ENDPOINTS.entry);
}

function isAcceptedType(type: string): type is NoticeDocument["type"] {
  return type === "privacy_notice" || type === "terms";
}

/** What the views show of the entry: the notice summary and the two documents. */
export function noticeContentOf(entry: EntryResponse): NoticeContent {
  const notice = entry.privacy_notice;
  return {
    demo: entry.demo === true,
    marker: notice.marker,
    sections: [
      { title: "Entidad responsable", text: notice.controller },
      { title: "Datos que se registran", text: notice.categories.join(". ") },
      { title: "Finalidades", text: notice.purposes.join(". ") },
      { title: "Plazo de conservación", text: notice.retention },
      { title: "Contacto y ejercicio de derechos", text: notice.contact },
    ],
    documents: entry.documents
      .filter((document) => isAcceptedType(document.type))
      .map(({ type, version, title, text }) => ({ type: type as NoticeDocument["type"], version, title, text })),
  };
}

/** The notice of the backend, or `null` when it cannot be asked (the views fall back to theirs). */
export async function getEntryForInstructions() {
  try {
    const entry = await getEntry();
    return { notice: noticeContentOf(entry), scenarios: entry.scenarios };
  } catch {
    return { notice: null, scenarios: [] };
  }
}

export async function getNoticeContent(): Promise<NoticeContent | null> {
  try {
    return noticeContentOf(await getEntry());
  } catch {
    return null;
  }
}
