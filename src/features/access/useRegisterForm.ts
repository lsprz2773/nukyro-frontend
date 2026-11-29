"use client";

import { useState, useTransition, type FormEvent } from "react";

import { signUp, type AccessResult } from "./actions";
import { focusFirstError } from "./focusFirstError";
import { nextDestination } from "./nextDestination";
import {
  hasErrors,
  validateRegister,
  type RegisterErrors,
  type RegisterValues,
} from "./validation";

const FIELD_ORDER = ["email", "password"] as const;

export interface RegisterForm {
  values: RegisterValues;
  errors: RegisterErrors;
  /** Error of the backend that belongs to no field. */
  formError?: string;
  /** The Server Action is running. */
  pending: boolean;
  showPassword: boolean;
  setValue: (field: "email" | "password", value: string) => void;
  setNoticeRead: (read: boolean) => void;
  toggleShowPassword: () => void;
  submit: (event: FormEvent<HTMLFormElement>) => void;
}

/** State shared by the desktop and mobile register layouts. */
export function useRegisterForm(): RegisterForm {
  const [values, setValues] = useState<RegisterValues>({
    email: "",
    password: "",
    noticeRead: false,
  });
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [formError, setFormError] = useState<string>();
  const [showPassword, setShowPassword] = useState(false);
  const [pending, startTransition] = useTransition();

  return {
    values,
    errors,
    formError,
    pending,
    showPassword,
    setValue(field, value) {
      setValues((current) => ({ ...current, [field]: value }));
      setErrors((current) => ({ ...current, [field]: undefined }));
      setFormError(undefined);
    },
    setNoticeRead: (noticeRead) => setValues((current) => ({ ...current, noticeRead })),
    toggleShowPassword: () => setShowPassword((visible) => !visible),
    submit(event) {
      event.preventDefault();
      if (pending) return;
      const form = event.currentTarget;
      const found = validateRegister(values);
      setErrors(found);
      setFormError(undefined);
      if (hasErrors(found)) {
        focusFirstError(form, found, FIELD_ORDER);
        return;
      }
      startTransition(async () => {
        // On success the action redirects and nothing comes back.
        const result: AccessResult | undefined = await signUp({ ...values, next: nextDestination() });
        if (!result) return;
        const fieldErrors = result.fieldErrors ?? {};
        setErrors(fieldErrors);
        setFormError(result.formError);
        focusFirstError(form, fieldErrors, FIELD_ORDER);
      });
    },
  };
}
