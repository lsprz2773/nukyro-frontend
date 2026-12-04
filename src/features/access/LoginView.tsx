"use client";

import { useSyncExternalStore } from "react";

import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { PasswordToggle, TextField } from "@/components/ui/TextField";
import { TextLink } from "@/components/ui/TextLink";
import { ROUTES } from "@/lib/routes";

import { AccessDesktop, AccessMobile, MobileForgotPassword, type AccessCopy } from "./AccessLayout";
import { loginNoticeOf } from "./notices";
import { useLoginForm, type LoginForm } from "./useLoginForm";

const COPY: AccessCopy = {
  eyebrow: "ACCESO A NUKYRO",
  tip: "Usa el correo con el que creaste tu cuenta.",
  title: { lead: "Inicia", highlight: "sesión" },
  subtitle: "Ingresa con tu correo y contraseña.",
  submitLabel: "Iniciar sesión",
  switchPrompt: "¿No tienes cuenta?",
  switchLink: { label: "Crear cuenta", href: ROUTES.register },
  mobileIntro: "Accede con los datos de tu cuenta.",
  presentation: { title: "Retoma tu experiencia", body: "Ingresa con tu correo y contraseña." },
};

/** Figma 276:395 · "Acceso — Login · Correo y contraseña" (desktop). */
export function LoginDesktop({ form, notice }: { form: LoginForm; notice?: string }) {
  return (
    <AccessDesktop
      copy={COPY}
      onSubmit={form.submit}
      pending={form.pending}
      formError={form.formError}
      notice={notice}
      fields={
        <>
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
              <TextLink href={ROUTES.forgotPassword}>¿Olvidaste tu contraseña?</TextLink>
            }
          />
        </>
      }
    />
  );
}

/** Figma 176:395 · "Móvil · Acceso — Login · Correo y contraseña". */
export function LoginMobile({ form, notice }: { form: LoginForm; notice?: string }) {
  return (
    <AccessMobile
      copy={COPY}
      onSubmit={form.submit}
      pending={form.pending}
      formError={form.formError}
      notice={notice}
      fields={
        <>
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
          <MobileForgotPassword />
        </>
      }
    />
  );
}

/**
 * `?notice=` after confirming the account or changing the password. It is read in the browser:
 * reading it on the server would need a `<Suspense>`, and a click on its fallback is lost. On the
 * server and during hydration there is no notice, so both renders match.
 */
function useLoginNotice(): string | undefined {
  return useSyncExternalStore(
    noSubscription,
    () => loginNoticeOf(new URLSearchParams(window.location.search).get("notice")),
    () => undefined,
  );
}

function noSubscription(): () => void {
  return () => undefined;
}

export function LoginView() {
  const form = useLoginForm();
  const notice = useLoginNotice();
  return (
    <ResponsiveView
      desktop={<LoginDesktop form={form} notice={notice} />}
      mobile={<LoginMobile form={form} notice={notice} />}
    />
  );
}
