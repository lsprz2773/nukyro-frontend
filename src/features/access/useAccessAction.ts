"use client";

import { useState, useTransition, type FormEvent } from "react";

import type { AccessResult } from "./actions";
import { focusFirstError } from "./focusFirstError";

type Errors = NonNullable<AccessResult["fieldErrors"]>;

export interface AccessAction {
  errors: Errors;
  formError?: string;
  notice?: string;
  pending: boolean;
  /** Clears the messages of a field when the person types in it. */
  clear: (field: keyof Errors) => void;
  /** Runs a Server Action from a form: checks first, then shows what came back. */
  submit: (
    event: FormEvent<HTMLFormElement>,
    check: () => Errors,
    action: () => Promise<AccessResult | undefined>,
    onDone?: (result: AccessResult) => void,
  ) => void;
  /** Runs a Server Action from a button (for example "Reenviar código"). */
  run: (action: () => Promise<AccessResult | undefined>) => void;
}

/** State of the forms of the confirmation and the password reset (one field order each). */
export function useAccessAction(order: readonly (keyof Errors)[]): AccessAction {
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [pending, startTransition] = useTransition();

  function show(result: AccessResult | undefined, form?: HTMLFormElement): AccessResult | undefined {
    // On success the actions that change page redirect and nothing comes back.
    if (!result) return undefined;
    const fieldErrors = result.fieldErrors ?? {};
    setErrors(fieldErrors);
    setFormError(result.formError);
    setNotice(result.notice);
    if (form) focusFirstError(form, fieldErrors, order);
    return result;
  }

  return {
    errors,
    formError,
    notice,
    pending,
    clear(field) {
      setErrors((current) => ({ ...current, [field]: undefined }));
      setFormError(undefined);
    },
    submit(event, check, action, onDone) {
      event.preventDefault();
      if (pending) return;
      const form = event.currentTarget;
      const found = check();
      setErrors(found);
      setFormError(undefined);
      if (Object.values(found).some(Boolean)) {
        focusFirstError(form, found, order);
        return;
      }
      startTransition(async () => {
        const result = show(await action(), form);
        if (result && onDone) onDone(result);
      });
    },
    run(action) {
      if (pending) return;
      startTransition(async () => {
        show(await action());
      });
    },
  };
}
