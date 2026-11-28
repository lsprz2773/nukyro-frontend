"use client";

import Image from "next/image";
import Link from "next/link";

import { DesktopFrame } from "@/components/layout/DesktopFrame";
import { MobileFrame } from "@/components/layout/MobileFrame";
import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { MobileCard, MobileHeading, ViewCard } from "@/components/layout/ViewCard";
import { NukyoTip } from "@/components/nukyo/NukyoTip";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Highlight } from "@/components/ui/Highlight";
import { StageBanner } from "@/components/ui/StageBanner";
import { PasswordToggle, TextField } from "@/components/ui/TextField";
import { TextLink } from "@/components/ui/TextLink";
import { TipBubble } from "@/components/ui/TipBubble";
import { ROUTES } from "@/lib/routes";

import { useLoginForm, type LoginForm } from "./useLoginForm";

const TIP = "Usa el correo con el que creaste tu cuenta.";

/** Figma 276:395 · "Acceso — Login · Correo y contraseña" (desktop). */
export function LoginDesktop({ form }: { form: LoginForm }) {
  return (
    <DesktopFrame
      rail={{ active: "home" }}
      eyebrow="ACCESO A NUKYRO"
      title="Acceso a tu cuenta"
      aside={
        <TextLink href={ROUTES.instructions} icon="shield">
          Aviso de privacidad
        </TextLink>
      }
    >
      <ViewCard width={640}>
        {/* TODO(backend): Nukyo state is fixed until real progress drives it. */}
        <StageBanner nukyo="idle" />
        <TipBubble>{TIP}</TipBubble>
        <div className="flex w-full flex-col items-center gap-2 text-center">
          <h2 className="font-display text-[30px] leading-[38px] font-bold text-brand-deep">
            Inicia sesión
          </h2>
          <p className="text-[17px] leading-[26px] text-body">Ingresa con tu correo y contraseña.</p>
        </div>
        <form noValidate onSubmit={form.submit} className="flex w-full flex-col gap-4">
          <TextField
            variant="desktop"
            label="Correo electrónico"
            icon="mail"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="tu@correo.com"
            value={form.values.email}
            onChange={(event) => form.setValue("email", event.target.value)}
            error={form.errors.email}
          />
          <TextField
            variant="desktop"
            label="Contraseña"
            icon="lock"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="Ingresa tu contraseña"
            value={form.values.password}
            onChange={(event) => form.setValue("password", event.target.value)}
            error={form.errors.password}
            labelAction={
              // TODO(backend): password recovery flow.
              <TextLink href={ROUTES.login}>¿Olvidaste tu contraseña?</TextLink>
            }
          />
          <Button type="submit" className="w-full">
            Iniciar sesión
          </Button>
        </form>
        <p className="flex items-center gap-1 text-[15px] text-body">
          ¿No tienes cuenta?
          <TextLink href={ROUTES.register}>Crear cuenta</TextLink>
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

/** Figma 176:395 · "Móvil · Acceso — Login · Correo y contraseña". */
export function LoginMobile({ form }: { form: LoginForm }) {
  return (
    <MobileFrame navigation="Acceso a tu cuenta">
      <MobileHeading
        eyebrow="ACCESO A NUKYRO"
        title={
          <>
            Inicia <Highlight>sesión</Highlight>
          </>
        }
        subtitle="Ingresa con tu correo y contraseña."
      />
      <MobileCard>
        <p className="w-full text-base leading-[23px] text-brand-stone">
          Accede con los datos de tu cuenta.
        </p>
        <form noValidate onSubmit={form.submit} className="flex w-full flex-col gap-3">
          <TextField
            variant="mobile"
            label="Correo electrónico"
            icon="mail-mobile"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="tu@correo.com"
            value={form.values.email}
            onChange={(event) => form.setValue("email", event.target.value)}
            error={form.errors.email}
          />
          <TextField
            variant="mobile"
            label="Contraseña"
            icon="lock-mobile"
            type={form.showPassword ? "text" : "password"}
            name="password"
            autoComplete="current-password"
            placeholder="Ingresa tu contraseña"
            value={form.values.password}
            onChange={(event) => form.setValue("password", event.target.value)}
            error={form.errors.password}
            trailing={
              <PasswordToggle visible={form.showPassword} onToggle={form.toggleShowPassword} />
            }
          />
          {/* TODO(backend): password recovery flow. */}
          <Link
            href={ROUTES.login}
            className="self-end text-right text-sm leading-5 text-brand-blue outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-blue"
          >
            ¿Olvidaste tu contraseña?
          </Link>
          <Button type="submit" variant="gradient">
            Iniciar sesión
          </Button>
        </form>
        <p className="flex w-full items-center gap-1.5 text-sm leading-5">
          <span className="min-w-px flex-1 text-brand-stone">¿No tienes cuenta?</span>
          <Link
            href={ROUTES.register}
            className="min-w-px flex-1 text-brand-blue outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-blue"
          >
            Crear cuenta
          </Link>
        </p>
        <hr className="h-px w-full border-0 bg-brand-pale" />
        <ButtonLink href={ROUTES.welcome} variant="soft">
          Continuar sin cuenta
        </ButtonLink>
      </MobileCard>
      <nav aria-label="Navegación de acceso" className="flex w-full flex-col gap-3 text-sm leading-5 text-brand-blue">
        <Link href={ROUTES.welcome} className="w-full outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-blue">
          ← Volver al inicio
        </Link>
        <Link
          href={ROUTES.instructions}
          className="w-full text-right underline outline-none focus-visible:ring-2 focus-visible:ring-brand-blue"
        >
          Aviso de privacidad
        </Link>
      </nav>
      <div className="relative h-[120px] w-full overflow-hidden rounded-2xl">
        <Image src="/images/case-scholarship.png" alt="" fill sizes="358px" className="object-cover" />
      </div>
      <MobileCard>
        <h2 className="w-full font-display text-xl leading-7 font-bold text-brand-deep">
          Retoma tu experiencia
        </h2>
        <p className="w-full text-base leading-[23px] text-brand-stone">
          Ingresa con tu correo y contraseña.
        </p>
        <p className="w-full text-sm leading-5 text-brand-stone">
          También puedes participar sin crear una cuenta.
        </p>
      </MobileCard>
      <div className="w-full p-4">
        <NukyoTip>{TIP}</NukyoTip>
      </div>
    </MobileFrame>
  );
}

export function LoginView() {
  const form = useLoginForm();
  return <ResponsiveView desktop={<LoginDesktop form={form} />} mobile={<LoginMobile form={form} />} />;
}
