"use client";

import { useEffect } from "react";

/** Marks `<html data-hydrated="true">` once React is live, so e2e tests never click too early. */
export function HydrationMarker() {
  useEffect(() => {
    document.documentElement.dataset.hydrated = "true";
  }, []);
  return null;
}
