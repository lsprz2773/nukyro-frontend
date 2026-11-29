"use client";

import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { Checkbox } from "@/components/ui/Checkbox";
import { PasswordToggle, TextField } from "@/components/ui/TextField";
import { PrivacyNoticeButton } from "@/features/instructions/PrivacyNoticeButton";
import { ROUTES } from "@/lib/routes";

import { AccessDesktop, AccessMobile, type AccessCopy } from "./AccessLayout";
import { useRegisterForm, type RegisterForm } from "./useRegisterForm";

const COPY: AccessCopy = {
  eyebrow: "REGISTRO EN NUKYRO",
  tip: "Revisa tus datos y consulta el aviso de privacidad.",
  title: { lead: "Crea tu", highlight: "cuenta" },
  subtitle: "Regístrate con tu correo y una contraseña.",
  submitLabel: "Crear cuenta",
  switchPrompt: "¿Ya tienes cuenta?",
  switchLink: { label: "Inicia sesión", href: ROUTES.login },
  mobileIntro: "Completa tus datos para crear tu cuenta.",
  presentation: {
    title: "Tu experiencia comienza aquí",
    body: "Crea una cuenta con tu correo y una contraseña.",
  },
};

const NOTICE_LINK = "outline-none focus-visible:ring-2 focus-visible:ring-brand-blue";

/** Figma 276:501 (aviso sin marcar) and 276:611 (aviso marcado), desktop. */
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
            placeholder="Crea una contraseña"
            value={form.values.password}
            onChange={(event) => form.setValue("password", event.target.value)}
            error={form.errors.password}
          />
          <Checkbox
            variant="desktop"
            name="noticeRead"
            checked={form.values.noticeRead}
            onChange={(event) => form.setNoticeRead(event.target.checked)}
          >
            <span className="flex flex-wrap gap-1 text-[15px]">
              <span className="text-brand-deep">He leído el</span>
              <PrivacyNoticeButton className={`font-semibold text-brand-blue hover:underline ${NOTICE_LINK} text-left`}>
                Aviso de privacidad
              </PrivacyNoticeButton>
              <span className="text-brand-stone">(opcional)</span>
            </span>
          </Checkbox>
        </>
      }
    />
  );
}

/** Figma 180:522 (aviso sin marcar) and 180:607 (aviso marcado), mobile. */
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
            placeholder="Crea una contraseña"
            value={form.values.password}
            onChange={(event) => form.setValue("password", event.target.value)}
            error={form.errors.password}
            trailing={
              <PasswordToggle visible={form.showPassword} onToggle={form.toggleShowPassword} />
            }
          />
          <Checkbox
            variant="mobile"
            name="noticeRead"
            checked={form.values.noticeRead}
            onChange={(event) => form.setNoticeRead(event.target.checked)}
          >
            <span className="flex items-center gap-2">
              <span className="min-w-px flex-1 text-sm leading-5 text-brand-deep">He leído el</span>
              <PrivacyNoticeButton className={`min-w-px flex-1 text-sm leading-5 text-brand-blue underline ${NOTICE_LINK} text-left`}>
                Aviso de privacidad
              </PrivacyNoticeButton>
              <span className="min-w-px flex-1 text-xs leading-[17px] text-brand-stone">
                (opcional)
              </span>
            </span>
          </Checkbox>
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
