"use client";

import { useEffect, useState } from "react";

import type { NoticeContent } from "@/lib/notice";

export const NOTICE_ENDPOINT = "/api/notice";

/**
 * Notice and terms in force, asked to `/api/notice` the first time the notice opens (`active`).
 * `undefined` while it loads and `null` when the backend could not be asked.
 */
export function useNoticeContent(active: boolean): NoticeContent | null | undefined {
  const [content, setContent] = useState<NoticeContent | null>();
  const loaded = content !== undefined;

  useEffect(() => {
    if (!active || loaded) return;
    const controller = new AbortController();
    fetch(NOTICE_ENDPOINT, { cache: "no-store", signal: controller.signal })
      .then(async (response) => (response.ok ? ((await response.json()) as NoticeContent) : null))
      .catch(() => null)
      .then((result) => {
        if (!controller.signal.aborted) setContent(result);
      });
    return () => controller.abort();
  }, [active, loaded]);

  return content;
}
