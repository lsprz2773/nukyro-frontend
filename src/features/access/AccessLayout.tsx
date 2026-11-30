"use client";

import Image from "next/image";
import Link from "next/link";
import { useTransition, type FormEvent, type ReactNode } from "react";

import { Icon } from "@/components/icons/Icon";
import { DesktopFrame } from "@/components/layout/DesktopFrame";
import { MobileFrame } from "@/components/layout/MobileFrame";
import { MobileCard, MobileHeading, ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { Button } from "@/components/ui/Button";
import { Highlight } from "@/components/ui/Highlight";
import { StageBanner } from "@/components/ui/StageBanner";
import { TEXT_LINK, TextLink } from "@/components/ui/TextLink";
import { PrivacyNoticeButton } from "@/features/instructions/PrivacyNoticeButton";
import { TipBubble } from "@/components/ui/TipBubble";
import { ROUTES } from "@/lib/routes";

import { continueWithoutAccount } from "./actions";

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
  /** The Server Action is running: the submit button is disabled. */
  pending?: boolean;
  /** Backend error that belongs to no field, announced above the submit button. */
  formError?: string;
  /** Confirmation to announce above the form (code sent, account confirmed…). */
  notice?: string;
}

/** Error of the whole form (`role="alert"`, so screen readers announce it). */
function FormError({ message, className }: { message?: string; className?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className={`flex w-full items-center gap-1.5 text-sm text-brand-deep motion-fade:animate-enter ${className ?? ""}`}
    >
      <span aria-hidden="true" className="font-bold text-brand-orange">
        !
      </span>
      {message}
    </p>
  );
}

/** Confirmation of a step (`role="status"`, announced without interrupting). */
function FormNotice({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="status"
      className="w-full rounded-xl bg-brand-pale px-4 py-3 text-sm leading-5 text-brand-deep motion-fade:animate-enter"
    >
      {message}
    </p>
  );
}

/**
 * "Continuar sin cuenta": goes to the instructions, where the participant without an account
 * accepts the three documents and the backend gives this browser its cookie.
 */
function ContinueWithoutAccount({
  variant,
  className,
}: {
  variant: "outline" | "soft";
  className?: string;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      variant={variant}
      className={className}
      disabled={pending}
      onClick={() => startTransition(() => continueWithoutAccount())}
    >
      Continuar sin cuenta
    </Button>
  );
}

/** Desktop access card (login and register share it). Figma 276:395, 276:501, 276:611. */
export function AccessDesktop({ copy, onSubmit, fields, pending, formError, notice }: AccessLayoutProps) {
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
        <FormNotice message={notice} />
        <form noValidate onSubmit={onSubmit} className="flex w-full flex-col gap-4">
          {fields}
          <FormError message={formError} />
          <Button type="submit" className="w-full" disabled={pending}>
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
          <ContinueWithoutAccount variant="outline" className="w-full" />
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
export function AccessMobile({ copy, onSubmit, fields, pending, formError, notice }: AccessLayoutProps) {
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
        <FormNotice message={notice} />
        <form noValidate onSubmit={onSubmit} className="flex w-full flex-col gap-3">
          {fields}
          <FormError message={formError} />
          <Button type="submit" variant="gradient" disabled={pending}>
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
        <ContinueWithoutAccount variant="soft" />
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
    <Link href={ROUTES.forgotPassword} className={`self-end text-right text-sm leading-5 text-brand-blue ${MOBILE_LINK}`}>
      ¿Olvidaste tu contraseña?
    </Link>
  );
}
