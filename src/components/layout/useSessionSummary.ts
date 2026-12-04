"use client";

import { useEffect, useState } from "react";

import type { SessionSummary } from "@/lib/session-summary";

export const SESSION_ENDPOINT = "/api/session";

async function fetchSessionSummary(signal: AbortSignal): Promise<SessionSummary> {
  try {
    const response = await fetch(SESSION_ENDPOINT, { cache: "no-store", signal });
    const summary = (await response.json()) as SessionSummary;
    return summary && typeof summary.status === "string" ? summary : { status: "error" };
  } catch {
    return { status: "error" };
  }
}

/**
 * Session of the browser for the client menus, asked to `/api/session` each time the menu opens
 * (`active`). `null` while it loads. The answer never holds a token.
 */
export function useSessionSummary(active: boolean): SessionSummary | null {
  const [summary, setSummary] = useState<SessionSummary | null>(null);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    fetchSessionSummary(controller.signal).then((result) => {
      if (!controller.signal.aborted) setSummary(result);
    });
    return () => controller.abort();
  }, [active]);

  return summary;
}

/** Sentence under "Tu cuenta". */
export function accountDescription(summary: SessionSummary | null): string {
  switch (summary?.status) {
    case undefined:
      return "Comprobando tu sesión…";
    case "user":
      return `Sesión iniciada como ${summary.nickname} (${summary.email}).`;
    case "participant":
      return "Participas sin cuenta desde este navegador.";
    case "error":
      return "No pudimos comprobar tu sesión.";
    default:
      return "Estás usando Nukyro sin iniciar sesión.";
  }
}
