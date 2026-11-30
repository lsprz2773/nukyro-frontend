"use client";

import { useState } from "react";

import { ResponsiveView } from "@/components/layout/ResponsiveView";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { ROUTES } from "@/lib/routes";

import { AccessDesktop, AccessMobile, type AccessCopy } from "./AccessLayout";
import { confirmAccount, resendConfirmation } from "./actions";
import { useAccessAction, type AccessAction } from "./useAccessAction";
import { validateCode } from "./validation";

const COPY: AccessCopy = {
  eyebrow: "REGISTRO EN NUKYRO",
  tip: "El código llega en unos minutos. Revisa también la carpeta de spam.",
  title: { lead: "Confirma tu", highlight: "cuenta" },
  subtitle: "Escribe el código de 6 dígitos que te enviamos por correo.",
  submitLabel: "Confirmar cuenta",
  switchPrompt: "¿Ya la confirmaste?",
  switchLink: { label: "Inicia sesión", href: ROUTES.login },
  mobileIntro: "Escribe el código que te enviamos por correo.",
  presentation: { title: "Un paso más", body: "Confirmamos que el correo es tuyo antes de abrir tu cuenta." },
};

interface ConfirmForm {
  code: string;
  setCode: (value: string) => void;
  action: AccessAction;
}

function Fields({ form, variant }: { form: ConfirmForm; variant: "desktop" | "mobile" }) {
  return (
    <>
      <TextField
        variant={variant}
        label="Código de verificación"
        icon={variant === "desktop" ? "lock" : "lock-mobile"}
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={6}
        placeholder="000000"
        value={form.code}
        onChange={(event) => form.setCode(event.target.value)}
        disabled={form.action.pending}
        error={form.action.errors.code}
      />
      <Button
        type="button"
        variant={variant === "desktop" ? "outline" : "soft"}
        disabled={form.action.pending}
        onClick={() => form.action.run(resendConfirmation)}
      >
        Reenviar código
      </Button>
    </>
  );
}

/** After the sign up with Cognito: the account works once its emailed code is confirmed. */
export function ConfirmAccountView() {
  const [code, setCodeValue] = useState("");
  const action = useAccessAction(["code"]);
  const form: ConfirmForm = {
    code,
    setCode(value) {
      setCodeValue(value.replace(/\D/g, ""));
      action.clear("code");
    },
    action,
  };
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) =>
    action.submit(
      event,
      () => ({ code: validateCode(code) }),
      () => confirmAccount({ code }),
    );
  const props = { copy: COPY, onSubmit, pending: action.pending, formError: action.formError, notice: action.notice };
  return (
    <ResponsiveView
      desktop={<AccessDesktop {...props} fields={<Fields form={form} variant="desktop" />} />}
      mobile={<AccessMobile {...props} fields={<Fields form={form} variant="mobile" />} />}
    />
  );
}
