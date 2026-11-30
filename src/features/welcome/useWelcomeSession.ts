"use client";

import { useEffect, useState } from "react";

import { SIMULATED_CHECK_MS, sessionBlockOf, type SessionBlock, type WelcomeState } from "./session";

export interface WelcomeSession {
  block: SessionBlock;
  /** Where "Reanudar" goes. */
  resumeHref: string;
  dialogOpen: boolean;
  openNewSessionDialog: () => void;
  closeDialog: () => void;
  /** "Reintentar": shows "Comprobando…" for a moment, then the result. */
  retry: () => void;
}

/**
 * Interactive state of the welcome view, shared by its desktop and mobile layouts. With a real
 * session (`live`) "Reintentar" reloads the page so the server checks the session again; in the
 * preview it follows the Figma prototype.
 */
export function useWelcomeSession(
  initial: WelcomeState,
  { live = false, resumeHref }: { live?: boolean; resumeHref: string },
): WelcomeSession {
  const [block, setBlock] = useState<SessionBlock>(sessionBlockOf(initial));
  const [dialogOpen, setDialogOpen] = useState(initial === "confirm-new");
  // Only a retried check finishes on its own; the "Comprobando sesión" preview stays as it is.
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (!retrying) return;
    // Preview only: "Error de comprobación" → "Comprobando sesión" → "Sesión en curso".
    const timer = setTimeout(() => {
      setRetrying(false);
      setBlock("in-progress");
    }, SIMULATED_CHECK_MS);
    return () => clearTimeout(timer);
  }, [retrying]);

  return {
    block,
    resumeHref,
    dialogOpen,
    openNewSessionDialog: () => setDialogOpen(true),
    closeDialog: () => setDialogOpen(false),
    retry() {
      setBlock("checking");
      if (live) window.location.reload();
      else setRetrying(true);
    },
  };
}
