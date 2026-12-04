"use client";

import { useState, useTransition, type FormEvent } from "react";

import { signIn, type AccessResult } from "./actions";
import { focusFirstError } from "./focusFirstError";
import { nextDestination } from "./nextDestination";
import { hasErrors, validateLogin, type LoginErrors, type LoginValues } from "./validation";

const FIELD_ORDER = ["email", "password"] as const;

export interface LoginForm {
  values: LoginValues;
  errors: LoginErrors;
  /** Error of the backend that belongs to no field. */
  formError?: string;
  /** The Server Action is running. */
  pending: boolean;
  showPassword: boolean;
  setValue: (field: keyof LoginValues, value: string) => void;
  toggleShowPassword: () => void;
  submit: (event: FormEvent<HTMLFormElement>) => void;
}

/** State shared by the desktop and mobile login, so both layouts stay in sync. */
export function useLoginForm(): LoginForm {
  const [values, setValues] = useState<LoginValues>({ email: "", password: "" });
  const [errors, setErrors] = useState<LoginErrors>({});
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
      // Clear the error of a field as soon as it is edited.
      setErrors((current) => ({ ...current, [field]: undefined }));
      setFormError(undefined);
    },
    toggleShowPassword: () => setShowPassword((visible) => !visible),
    submit(event) {
      event.preventDefault();
      if (pending) return;
      const form = event.currentTarget;
      const found = validateLogin(values);
      setErrors(found);
      setFormError(undefined);
      if (hasErrors(found)) {
        focusFirstError(form, found, FIELD_ORDER);
        return;
      }
      startTransition(async () => {
        // On success the action redirects and nothing comes back.
        const result: AccessResult | undefined = await signIn({ ...values, next: nextDestination() });
        if (!result) return;
        const fieldErrors = result.fieldErrors ?? {};
        setErrors(fieldErrors);
        setFormError(result.formError);
        focusFirstError(form, fieldErrors, FIELD_ORDER);
      });
    },
  };
}
