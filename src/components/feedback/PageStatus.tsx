"use client";

import type { ReactNode } from "react";

import { NukyoAvatar } from "@/components/nukyo/NukyoAvatar";
import type { NukyoState } from "@/lib/nukyo";

/**
 * Whole-page status while a view waits for the backend, or when it could not load. Not in Figma:
 * it reuses the card, the colors and Nukyo of the views.
 */
export function PageStatus({
  title,
  text,
  nukyo,
  busy = false,
  children,
}: {
  title: string;
  text: string;
  nukyo: NukyoState;
  /** Loading: announced politely and marked busy. */
  busy?: boolean;
  children?: ReactNode;
}) {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-page p-6">
      <section
        role={busy ? "status" : "alert"}
        aria-busy={busy || undefined}
        className="flex w-full max-w-[480px] flex-col items-center gap-4 rounded-[20px] bg-white px-8 py-10 text-center shadow-[0_12px_40px_0_rgba(32,32,56,0.12)]"
      >
        <NukyoAvatar state={nukyo} size={100} />
        <h1 className="font-display text-2xl leading-[30px] font-bold text-brand-deep">{title}</h1>
        <p className="text-base leading-6 text-body">{text}</p>
        {children && <div className="flex w-full flex-col items-center gap-3 pt-2">{children}</div>}
      </section>
    </main>
  );
}

/** Fallback of the views that read the backend before rendering. */
export function LoadingPage() {
  return <PageStatus busy nukyo="thinking" title="Cargando…" text="Estamos recuperando tu avance." />;
}
