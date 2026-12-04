"use client";

import { useState } from "react";

import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { PasswordToggle, TextField } from "@/components/ui/TextField";
import { ROUTES } from "@/lib/routes";

import { AccessDesktop, AccessMobile, type AccessCopy } from "./AccessLayout";
import { requestPasswordReset, resetPassword } from "./actions";
import { useAccessAction, type AccessAction } from "./useAccessAction";
import { validateEmail, validateReset } from "./validation";

const BASE = {
  eyebrow: "ACCESO A NUKYRO",
  switchPrompt: "¿Recordaste tu contraseña?",
  switchLink: { label: "Inicia sesión", href: ROUTES.login },
  presentation: { title: "Recupera tu acceso", body: "Te enviamos un código para crear una contraseña nueva." },
};

const COPY: Record<Step, AccessCopy> = {
  email: {
    ...BASE,
    tip: "Usa el correo con el que creaste tu cuenta.",
    title: { lead: "Recupera tu", highlight: "contraseña" },
    subtitle: "Te enviaremos un código a tu correo.",
    submitLabel: "Enviar código",
    mobileIntro: "Escribe el correo de tu cuenta.",
  },
  reset: {
    ...BASE,
    tip: "El código llega en unos minutos. Revisa también la carpeta de spam.",
    title: { lead: "Crea una", highlight: "contraseña nueva" },
    subtitle: "Escribe el código que te enviamos y tu contraseña nueva.",
    submitLabel: "Cambiar contraseña",
    mobileIntro: "Escribe el código y tu contraseña nueva.",
  },
};

type Step = "email" | "reset";

interface ResetForm {
  step: Step;
  values: { email: string; code: string; password: string };
  setValue: (field: "email" | "code" | "password", value: string) => void;
  showPassword: boolean;
  toggleShowPassword: () => void;
  action: AccessAction;
}

function Fields({ form, variant }: { form: ResetForm; variant: "desktop" | "mobile" }) {
  const desktop = variant === "desktop";
  if (form.step === "email") {
    return (
      <TextField
        variant={variant}
        label="Correo electrónico"
        icon={desktop ? "mail" : "mail-mobile"}
        type="email"
        name="email"
        autoComplete="email"
        placeholder="tu@correo.com"
        value={form.values.email}
        onChange={(event) => form.setValue("email", event.target.value)}
        disabled={form.action.pending}
        error={form.action.errors.email}
      />
    );
  }
  return (
    <>
      <TextField
        variant={variant}
        label="Código de verificación"
        icon={desktop ? "lock" : "lock-mobile"}
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        placeholder="000000"
        value={form.values.code}
        onChange={(event) => form.setValue("code", event.target.value.replace(/\D/g, ""))}
        disabled={form.action.pending}
        error={form.action.errors.code}
      />
      <TextField
        variant={variant}
        label="Contraseña nueva"
        icon={desktop ? "lock" : "lock-mobile"}
        type={form.showPassword ? "text" : "password"}
        name="password"
        autoComplete="new-password"
        placeholder="10 o más caracteres, con mayúscula y número"
        value={form.values.password}
        onChange={(event) => form.setValue("password", event.target.value)}
        disabled={form.action.pending}
        error={form.action.errors.password}
        trailing={<PasswordToggle visible={form.showPassword} onToggle={form.toggleShowPassword} />}
      />
    </>
  );
}

/** "¿Olvidaste tu contraseña?": first the email gets a code, then the code sets a new password. */
export function ForgotPasswordView() {
  const [step, setStep] = useState<Step>("email");
  const [values, setValues] = useState({ email: "", code: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const action = useAccessAction(step === "email" ? ["email"] : ["code", "password"]);
  const form: ResetForm = {
    step,
    values,
    setValue(field, value) {
      setValues((current) => ({ ...current, [field]: value }));
      action.clear(field);
    },
    showPassword,
    toggleShowPassword: () => setShowPassword((visible) => !visible),
    action,
  };
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) =>
    step === "email"
      ? action.submit(
          event,
          () => ({ email: validateEmail(values.email) }),
          () => requestPasswordReset({ email: values.email }),
          (result) => {
            if (result.notice) setStep("reset");
          },
        )
      : action.submit(
          event,
          () => validateReset(values),
          () => resetPassword({ code: values.code, password: values.password }),
        );
  const props = {
    copy: COPY[step],
    onSubmit,
    pending: action.pending,
    formError: action.formError,
    notice: action.notice,
  };
  return (
    <ResponsiveView
      // `key`: each step gets its own inputs. The fields are disabled while an action runs: what is
      // typed before its transition ends would be lost.
      desktop={<AccessDesktop {...props} fields={<Fields key={step} form={form} variant="desktop" />} />}
      mobile={<AccessMobile {...props} fields={<Fields key={step} form={form} variant="mobile" />} />}
    />
  );
}
