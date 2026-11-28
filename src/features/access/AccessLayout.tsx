"use client";

import Image from "next/image";
import Link from "next/link";
import type { FormEvent, ReactNode } from "react";

import { Icon } from "@/components/icons/Icon";
import { DesktopFrame } from "@/components/layout/DesktopFrame";
import { MobileFrame } from "@/components/layout/MobileFrame";
import { MobileCard, MobileHeading, ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Highlight } from "@/components/ui/Highlight";
import { StageBanner } from "@/components/ui/StageBanner";
import { TEXT_LINK, TextLink } from "@/components/ui/TextLink";
import { PrivacyNoticeButton } from "@/features/instructions/PrivacyNoticeButton";
import { TipBubble } from "@/components/ui/TipBubble";
import { ROUTES } from "@/lib/routes";

const MOBILE_LINK =
  "outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-blue";

/** Copy that changes between the login and the register views. */
export interface AccessCopy {
  /** Header eyebrow ("ACCESO A NUKYRO", "REGISTRO EN NUKYRO"). */
  eyebrow: string;
  tip: string;
  /** Card title split so the mobile heading can highlight the last word. */
  title: { lead: string; highlight: string };
  subtitle: string;
  submitLabel: string;
  /** "¿No tienes cuenta?" + link. */
  switchPrompt: string;
  switchLink: { label: string; href: string };
  mobileIntro: string;
  /** Mobile "Presentación breve" card. */
  presentation: { title: string; body: string };
}

export interface AccessLayoutProps {
  copy: AccessCopy;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  /** Fields of the form (they differ per layout and per view). */
  fields: ReactNode;
}

/** Desktop access card (login and register share it). Figma 276:395, 276:501, 276:611. */
export function AccessDesktop({ copy, onSubmit, fields }: AccessLayoutProps) {
  return (
    <DesktopFrame
      rail={{ active: "home" }}
      eyebrow={copy.eyebrow}
      title="Acceso a tu cuenta"
      aside={
        <PrivacyNoticeButton className={TEXT_LINK}>
          <Icon name="shield" size={18} className="shrink-0" />
          Aviso de privacidad
        </PrivacyNoticeButton>
      }
    >
      <ViewCard width={640}>
        {/* TODO(backend): Nukyo state is fixed until real progress drives it. */}
        <StageBanner nukyo="idle" />
        <TipBubble>{copy.tip}</TipBubble>
        <div className="flex w-full flex-col items-center gap-2 text-center">
          <h2 className="font-display text-[30px] leading-[38px] font-bold text-brand-deep">
            {copy.title.lead} {copy.title.highlight}
          </h2>
          <p className="text-[17px] leading-[26px] text-body">{copy.subtitle}</p>
        </div>
        <form noValidate onSubmit={onSubmit} className="flex w-full flex-col gap-4">
          {fields}
          <Button type="submit" className="w-full">
            {copy.submitLabel}
          </Button>
        </form>
        <p className="flex items-center gap-1 text-[15px] text-body">
          {copy.switchPrompt}
          <TextLink href={copy.switchLink.href}>{copy.switchLink.label}</TextLink>
        </p>
        <hr className="h-px w-full border-0 bg-line" />
        <div className="flex w-full flex-col items-center gap-2.5">
          <p className="w-full text-center text-[15px] text-body">
            También puedes participar sin crear una cuenta.
          </p>
          <ButtonLink href={ROUTES.welcome} variant="outline" className="w-full">
            Continuar sin cuenta
          </ButtonLink>
        </div>
        <div className="flex w-full items-center justify-between">
          <TextLink href={ROUTES.welcome} icon="arrow-left">
            Volver al inicio
          </TextLink>
        </div>
      </ViewCard>
    </DesktopFrame>
  );
}

/** Mobile access screen (login and register share it). Figma 176:395, 180:522, 180:607. */
export function AccessMobile({ copy, onSubmit, fields }: AccessLayoutProps) {
  return (
    <MobileFrame navigation="Acceso a tu cuenta">
      <MobileHeading
        eyebrow={copy.eyebrow}
        title={
          <>
            {copy.title.lead} <Highlight>{copy.title.highlight}</Highlight>
          </>
        }
        subtitle={copy.subtitle}
      />
      <MobileCard>
        <p className="w-full text-base leading-[23px] text-brand-stone">{copy.mobileIntro}</p>
        <form noValidate onSubmit={onSubmit} className="flex w-full flex-col gap-3">
          {fields}
          <Button type="submit" variant="gradient">
            {copy.submitLabel}
          </Button>
        </form>
        <p className="flex w-full items-center gap-1.5 text-sm leading-5">
          <span className="min-w-px flex-1 text-brand-stone">{copy.switchPrompt}</span>
          <Link href={copy.switchLink.href} className={`min-w-px flex-1 text-brand-blue ${MOBILE_LINK}`}>
            {copy.switchLink.label}
          </Link>
        </p>
        <hr className="h-px w-full border-0 bg-brand-pale" />
        <ButtonLink href={ROUTES.welcome} variant="soft">
          Continuar sin cuenta
        </ButtonLink>
      </MobileCard>
      <nav
        aria-label="Navegación de acceso"
        className="flex w-full flex-col gap-3 text-sm leading-5 text-brand-blue"
      >
        <Link href={ROUTES.welcome} className={`w-full ${MOBILE_LINK}`}>
          ← Volver al inicio
        </Link>
        <PrivacyNoticeButton className={`w-full text-right underline ${MOBILE_LINK}`}>
          Aviso de privacidad
        </PrivacyNoticeButton>
      </nav>
      <div className="relative h-[120px] w-full overflow-hidden rounded-2xl">
        <Image src="/images/case-scholarship.png" alt="" fill sizes="358px" className="object-cover" />
      </div>
      <MobileCard>
        <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">
          {copy.presentation.title}
        </h2>
        <p className="w-full text-base leading-[23px] text-brand-stone">{copy.presentation.body}</p>
        <p className="w-full text-sm leading-5 text-brand-stone">
          También puedes participar sin crear una cuenta.
        </p>
      </MobileCard>
      <div className="w-full p-4">
        <NukyoTip>{copy.tip}</NukyoTip>
      </div>
    </MobileFrame>
  );
}

/** Mobile "¿Olvidaste tu contraseña?" link, right aligned. */
export function MobileForgotPassword() {
  return (
    // TODO(backend): password recovery flow.
    <Link href={ROUTES.login} className={`self-end text-right text-sm leading-5 text-brand-blue ${MOBILE_LINK}`}>
      ¿Olvidaste tu contraseña?
    </Link>
  );
}
