"use client";

import { useState, type ReactNode } from "react";

import { useIsDesktop } from "@/lib/useIsDesktop";

import { NoticeDetail } from "./NoticeDetail";

/**
 * "Aviso de privacidad" outside the instructions view (login and register): opens the full
 * notice on the same page, as the Figma prototype does, instead of leaving the form.
 */
export function PrivacyNoticeButton({ className, children }: { className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const isDesktop = useIsDesktop();
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={className}>
        {children}
      </button>
      <NoticeDetail
        open={open}
        onClose={() => setOpen(false)}
        variant={isDesktop ? "desktop" : "mobile"}
        backLabel="Volver"
      />
    </>
  );
}
