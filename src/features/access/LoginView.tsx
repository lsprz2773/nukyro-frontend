"use client";

import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { PasswordToggle, TextField } from "@/components/ui/TextField";
import { TextLink } from "@/components/ui/TextLink";
import { ROUTES } from "@/lib/routes";

import { AccessDesktop, AccessMobile, MobileForgotPassword, type AccessCopy } from "./AccessLayout";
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
export function LoginDesktop({ form }: { form: LoginForm }) {
  return (
    <AccessDesktop
      copy={COPY}
      onSubmit={form.submit}
      pending={form.pending}
      formError={form.formError}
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
              // TODO(backend): password recovery flow.
              <TextLink href={ROUTES.login}>¿Olvidaste tu contraseña?</TextLink>
            }
          />
        </>
      }
    />
  );
}

/** Figma 176:395 · "Móvil · Acceso — Login · Correo y contraseña". */
export function LoginMobile({ form }: { form: LoginForm }) {
  return (
    <AccessMobile
      copy={COPY}
      onSubmit={form.submit}
      pending={form.pending}
      formError={form.formError}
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

export function LoginView() {
  const form = useLoginForm();
  return (
    <ResponsiveView desktop={<LoginDesktop form={form} />} mobile={<LoginMobile form={form} />} />
  );
}
