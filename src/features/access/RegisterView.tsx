"use client";

import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { PasswordToggle, TextField } from "@/components/ui/TextField";
import { ROUTES } from "@/lib/routes";

import { AccessDesktop, AccessMobile, type AccessCopy } from "./AccessLayout";
import { useRegisterForm, type RegisterForm } from "./useRegisterForm";

const COPY: AccessCopy = {
  eyebrow: "REGISTRO EN NUKYRO",
  tip: "Elige cómo quieres que te llamemos y revisa tus datos.",
  title: { lead: "Crea tu", highlight: "cuenta" },
  subtitle: "Regístrate con un apodo, tu correo y una contraseña.",
  submitLabel: "Crear cuenta",
  switchPrompt: "¿Ya tienes cuenta?",
  switchLink: { label: "Inicia sesión", href: ROUTES.login },
  mobileIntro: "Completa tus datos para crear tu cuenta.",
  presentation: {
    title: "Tu experiencia comienza aquí",
    body: "Crea una cuenta con tu correo y una contraseña.",
  },
};

/**
 * Figma 276:501 and 276:611, desktop. The "He leído el Aviso" box of the design moved to the
 * instructions, where the three documents the backend asks for are accepted (with or without an
 * account); the nickname is new because the backend shows it in the app.
 */
export function RegisterDesktop({ form }: { form: RegisterForm }) {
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
            label="Apodo"
            icon="user"
            name="nickname"
            autoComplete="nickname"
            maxLength={40}
            placeholder="¿Cómo quieres que te llamemos?"
            value={form.values.nickname}
            onChange={(event) => form.setValue("nickname", event.target.value)}
            error={form.errors.nickname}
          />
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
            autoComplete="new-password"
            placeholder="10 o más caracteres, con mayúscula y número"
            value={form.values.password}
            onChange={(event) => form.setValue("password", event.target.value)}
            error={form.errors.password}
          />
        </>
      }
    />
  );
}

/** Figma 180:522 and 180:607, mobile (same changes as the desktop layout). */
export function RegisterMobile({ form }: { form: RegisterForm }) {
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
            label="Apodo"
            icon="user"
            name="nickname"
            autoComplete="nickname"
            maxLength={40}
            placeholder="¿Cómo quieres que te llamemos?"
            value={form.values.nickname}
            onChange={(event) => form.setValue("nickname", event.target.value)}
            error={form.errors.nickname}
          />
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
            autoComplete="new-password"
            placeholder="10 o más caracteres, con mayúscula y número"
            value={form.values.password}
            onChange={(event) => form.setValue("password", event.target.value)}
            error={form.errors.password}
            trailing={
              <PasswordToggle visible={form.showPassword} onToggle={form.toggleShowPassword} />
            }
          />
        </>
      }
    />
  );
}

export function RegisterView() {
  const form = useRegisterForm();
  return (
    <ResponsiveView
      desktop={<RegisterDesktop form={form} />}
      mobile={<RegisterMobile form={form} />}
    />
  );
}
