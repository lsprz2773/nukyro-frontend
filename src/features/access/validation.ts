/**
 * Client-side checks of the access forms. They only make the forms feel real: nothing is sent.
 * TODO(backend): the server must validate again and answer wrong credentials or taken emails.
 */

export interface LoginValues {
  email: string;
  password: string;
}

export type LoginErrors = Partial<Record<keyof LoginValues, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | undefined {
  const value = email.trim();
  if (!value) return "Escribe tu correo electrónico.";
  if (!EMAIL.test(value)) return "Revisa el formato del correo, por ejemplo tu@correo.com.";
  return undefined;
}

export function validateLogin({ email, password }: LoginValues): LoginErrors {
  const errors: LoginErrors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (!password) errors.password = "Escribe tu contraseña.";
  return errors;
}

export function hasErrors(errors: object): boolean {
  return Object.values(errors).some(Boolean);
}
