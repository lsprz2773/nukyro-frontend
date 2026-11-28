"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { ROUTES } from "@/lib/routes";

import { focusFirstError } from "./focusFirstError";
import {
  hasErrors,
  validateRegister,
  type RegisterErrors,
  type RegisterValues,
} from "./validation";

export interface RegisterForm {
  values: RegisterValues;
  errors: RegisterErrors;
  showPassword: boolean;
  setValue: (field: "email" | "password", value: string) => void;
  setNoticeRead: (read: boolean) => void;
  toggleShowPassword: () => void;
  submit: (event: FormEvent<HTMLFormElement>) => void;
}

/** State shared by the desktop and mobile register layouts. */
export function useRegisterForm(): RegisterForm {
  const router = useRouter();
  const [values, setValues] = useState<RegisterValues>({
    email: "",
    password: "",
    noticeRead: false,
  });
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [showPassword, setShowPassword] = useState(false);

  return {
    values,
    errors,
    showPassword,
    setValue(field, value) {
      setValues((current) => ({ ...current, [field]: value }));
      setErrors((current) => ({ ...current, [field]: undefined }));
    },
    setNoticeRead: (noticeRead) => setValues((current) => ({ ...current, noticeRead })),
    toggleShowPassword: () => setShowPassword((visible) => !visible),
    submit(event) {
      event.preventDefault();
      const found = validateRegister(values);
      setErrors(found);
      if (hasErrors(found)) {
        focusFirstError(event.currentTarget, found, ["email", "password"]);
        return;
      }
      // TODO(backend): create the account (and store whether the notice was read).
      router.push(ROUTES.welcome);
    },
  };
}
