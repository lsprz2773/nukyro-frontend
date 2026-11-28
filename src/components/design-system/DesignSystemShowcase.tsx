"use client";

import { useState, type ReactNode } from "react";

import { Icon } from "@/components/icons/Icon";
import { ICONS, type IconName } from "@/components/icons/icon-data";
import { DesktopFrame } from "@/components/layout/DesktopFrame";
import { MobileFrame } from "@/components/layout/MobileFrame";
import { NukyoAvatar } from "@/components/nukyo/NukyoAvatar";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { Button } from "@/components/ui/Button";
import { StageBanner } from "@/components/ui/StageBanner";
import { TipBubble } from "@/components/ui/TipBubble";

const COLORS = [
  ["brand-blue", "#4737FF", "bg-brand-blue"],
  ["brand-deep", "#202038", "bg-brand-deep"],
  ["brand-orange", "#F75D03", "bg-brand-orange"],
  ["brand-pale", "#D1CDFF", "bg-brand-pale"],
  ["brand-stone", "#5E5E6A", "bg-brand-stone"],
  ["ink", "#101018", "bg-ink"],
  ["indigo", "#3529BF", "bg-indigo"],
  ["lilac", "#ACA5FF", "bg-lilac"],
  ["body", "#4A4A58", "bg-body"],
  ["page", "#F7F6FD", "bg-page"],
  ["line", "#E4E2F3", "bg-line"],
  ["tint", "#F1EFFF", "bg-tint"],
] as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex w-full flex-col gap-4">
      <h2 className="font-display text-[22px] font-bold text-brand-deep">{title}</h2>
      {children}
    </section>
  );
}

function Showcase() {
  const [clicks, setClicks] = useState(0);
  return (
    <div className="flex w-full max-w-[920px] flex-col gap-10 rounded-3xl border border-line bg-white px-14 pt-7 pb-8">
      <Section title="Colores">
        <ul className="grid grid-cols-4 gap-3">
          {COLORS.map(([name, hex, bg]) => (
            <li key={name} className="flex items-center gap-3 text-sm">
              <span className={`size-10 rounded-lg border border-line ${bg}`} />
              <span>
                <span className="block font-semibold">{name}</span>
                <span className="font-mono text-brand-stone">{hex}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Tipografía">
        <p className="font-display text-[32px] font-bold">Space Grotesk · Heading H1 32</p>
        <p className="font-display text-[22px] font-bold">Space Grotesk · Heading H2 22</p>
        <p className="text-base">Inter · Body 16</p>
        <p className="text-sm text-brand-stone">Inter · Body secondary 14</p>
        <p className="font-mono text-sm">JetBrains Mono · Code 14</p>
        <p className="text-brand-gradient font-display text-[32px] font-bold">Degradado de marca</p>
      </Section>

      <Section title="Botones">
        <div className="flex flex-wrap items-center gap-4">
          <Button onClick={() => setClicks((n) => n + 1)}>Comenzar</Button>
          <Button disabled>Deshabilitado</Button>
          <span className="text-sm text-brand-stone" aria-live="polite">
            Clics: {clicks}
          </span>
        </div>
        <div className="flex w-[358px] flex-col gap-3">
          <Button variant="gradient">Continuar</Button>
          <Button variant="gradient" disabled>
            Deshabilitado
          </Button>
        </div>
      </Section>

      <Section title="Íconos">
        <ul className="flex flex-wrap gap-4">
          {(Object.keys(ICONS) as IconName[]).map((name) => (
            <li key={name} className="flex w-20 flex-col items-center gap-1 text-xs text-brand-stone">
              <Icon name={name} size={22} className="text-brand-blue" />
              {name}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Nukyo">
        <TipBubble>Lee con calma y considera a las personas involucradas.</TipBubble>
        <StageBanner image="/images/case-scholarship.png" />
        <div className="flex items-center gap-6">
          <NukyoAvatar />
          <NukyoAvatar state="thinking" />
        </div>
        <div className="w-[358px]">
          <NukyoTip>Lee con calma y considera a las personas involucradas.</NukyoTip>
        </div>
      </Section>
    </div>
  );
}

/** Development page with the tokens and base components (`NUKYRO_PREVIEW_ENABLED=true`). */
export function DesignSystemShowcase() {
  return (
    <>
      <div className="hidden lg:block">
        <DesktopFrame eyebrow="NUKYRO · DESARROLLO" title="Sistema de diseño">
          <Showcase />
        </DesktopFrame>
      </div>
      <div className="lg:hidden">
        <MobileFrame navigation="Sistema de diseño">
          <div className="flex flex-col gap-3">
            <Button variant="gradient">Comenzar</Button>
            <NukyoTip>Lee con calma y considera a las personas involucradas.</NukyoTip>
          </div>
        </MobileFrame>
      </div>
    </>
  );
}
