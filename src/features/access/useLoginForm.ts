"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { ROUTES } from "@/lib/routes";

import { focusFirstError } from "./focusFirstError";
import { hasErrors, validateLogin, type LoginErrors, type LoginValues } from "./validation";

export interface LoginForm {
  values: LoginValues;
  errors: LoginErrors;
  showPassword: boolean;
  setValue: (field: keyof LoginValues, value: string) => void;
  toggleShowPassword: () => void;
  submit: (event: FormEvent<HTMLFormElement>) => void;
}

/** State shared by the desktop and mobile login, so both layouts stay in sync. */
export function useLoginForm(): LoginForm {
  const router = useRouter();
  const [values, setValues] = useState<LoginValues>({ email: "", password: "" });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [showPassword, setShowPassword] = useState(false);

  return {
    values,
    errors,
    showPassword,
    setValue(field, value) {
      setValues((current) => ({ ...current, [field]: value }));
      // Clear the error of a field as soon as it is edited.
      setErrors((current) => ({ ...current, [field]: undefined }));
    },
    toggleShowPassword: () => setShowPassword((visible) => !visible),
    submit(event) {
      event.preventDefault();
      const found = validateLogin(values);
      setErrors(found);
      if (hasErrors(found)) {
        focusFirstError(event.currentTarget, found, ["email", "password"]);
        return;
      }
      // TODO(backend): sign in with the API and handle wrong credentials.
      router.push(ROUTES.welcome);
    },
  };
}
