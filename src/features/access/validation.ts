/**
 * Checks of the access forms. The forms run them before calling the Server Action and the action
 * (./actions.ts) runs them again on the server; the backend answers wrong credentials and taken
 * emails.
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

export interface RegisterValues {
  email: string;
  password: string;
  /** "He leído el Aviso de privacidad (opcional)". Never required. */
  noticeRead: boolean;
}

export type RegisterErrors = Partial<Record<"email" | "password", string>>;

export const MIN_PASSWORD_LENGTH = 8;

export function validateRegister({ email, password }: RegisterValues): RegisterErrors {
  const errors: RegisterErrors = {};
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (!password) errors.password = "Crea una contraseña.";
  else if (password.length < MIN_PASSWORD_LENGTH)
    errors.password = `Usa al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  return errors;
}
