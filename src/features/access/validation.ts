/**
 * Checks of the access forms. The forms run them before calling the Server Action and the action
 * (./actions.ts) runs them again on the server; the identity provider answers wrong credentials and
 * taken emails.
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
  /** Name shown in the app ("Apodo"). The identity provider keeps it in the token. */
  nickname: string;
  email: string;
  password: string;
}

export type RegisterErrors = Partial<Record<keyof RegisterValues, string>>;

export const MIN_PASSWORD_LENGTH = 8;
/** The backend accepts nicknames of 1 to 40 characters. */
export const MAX_NICKNAME_LENGTH = 40;

export function validateNickname(nickname: string): string | undefined {
  const value = nickname.trim();
  if (!value) return "Escribe cómo quieres que te llamemos.";
  if (value.length > MAX_NICKNAME_LENGTH) return `Usa como máximo ${MAX_NICKNAME_LENGTH} caracteres.`;
  return undefined;
}

export function validateRegister({ nickname, email, password }: RegisterValues): RegisterErrors {
  const errors: RegisterErrors = {};
  const nicknameError = validateNickname(nickname);
  if (nicknameError) errors.nickname = nicknameError;
  const emailError = validateEmail(email);
  if (emailError) errors.email = emailError;
  if (!password) errors.password = "Crea una contraseña.";
  else if (password.length < MIN_PASSWORD_LENGTH)
    errors.password = `Usa al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  return errors;
}
