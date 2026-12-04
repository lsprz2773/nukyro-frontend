// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { acceptedVersions } from "@/lib/notice";

import { getNoticeContent, noticeContentOf } from "./entry";
import { MOCK_ENTRY } from "./mock-backend";

describe("notice in force", () => {
  beforeEach(() => vi.stubEnv("MOCK_BACKEND", "true"));
  afterEach(() => vi.unstubAllEnvs());

  it("summarizes the privacy notice and keeps the two documents with their versions", () => {
    const notice = noticeContentOf(MOCK_ENTRY);
    expect(notice.demo).toBe(true);
    expect(notice.sections.map((section) => section.title)).toEqual([
      "Entidad responsable",
      "Datos que se registran",
      "Finalidades",
      "Plazo de conservación",
      "Contacto y ejercicio de derechos",
    ]);
    expect(notice.sections[1].text).toBe("Identificador aleatorio del navegador. Decisiones tomadas en el caso");
    expect(acceptedVersions(notice)).toEqual({ privacy: "MOCK-1", terms: "MOCK-1" });
  });

  it("leaves out documents that are not accepted on entry", () => {
    const notice = noticeContentOf({
      ...MOCK_ENTRY,
      documents: [...MOCK_ENTRY.documents, { type: "cookies", version: "1", title: "Cookies", text: "…" }],
    });
    expect(notice.documents.map((document) => document.type)).toEqual(["privacy_notice", "terms"]);
    expect(acceptedVersions({ ...notice, documents: notice.documents.slice(0, 1) })).toBeNull();
  });

  it("asks the backend, and answers null when it cannot", async () => {
    expect((await getNoticeContent())?.documents).toHaveLength(2);
    vi.stubEnv("MOCK_BACKEND", "false");
    vi.stubEnv("BACKEND_URL", "");
    expect(await getNoticeContent()).toBeNull();
  });
});
