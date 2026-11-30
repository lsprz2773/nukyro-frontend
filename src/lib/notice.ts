/**
 * Privacy notice and terms as the views show them. They come from `GET /entry` of the backend
 * (`noticeContentOf` in src/lib/server/entry.ts), so the copy and the version that is accepted are
 * always the ones the backend has in force. It holds no personal data.
 */

export interface NoticeSection {
  title: string;
  text: string;
}

export interface NoticeDocument {
  type: "privacy_notice" | "terms";
  version: string;
  title: string;
  text: string;
}

export interface NoticeContent {
  /** Sample documents of a demo backend: the views say they are not final. */
  demo: boolean;
  /** Short warning of the demo documents ("Ejemplo, sin validez legal"). */
  marker?: string;
  /** Summary of the privacy notice: controller, data, purposes, retention and contact. */
  sections: NoticeSection[];
  /** Privacy notice and terms, with the version the participant accepts. */
  documents: NoticeDocument[];
}

/** The two documents the participant accepts, with their versions (`POST /participants`). */
export function acceptedVersions(content: NoticeContent): { privacy: string; terms: string } | null {
  const privacy = content.documents.find((document) => document.type === "privacy_notice")?.version;
  const terms = content.documents.find((document) => document.type === "terms")?.version;
  return privacy && terms ? { privacy, terms } : null;
}
