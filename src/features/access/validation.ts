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

/** Same policy as the Cognito pool: 10 characters with an uppercase, a lowercase and a digit. */
export const MIN_PASSWORD_LENGTH = 10;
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
  const passwordError = validateNewPassword(password);
  if (passwordError) errors.password = passwordError;
  return errors;
}

export function validateNewPassword(password: string): string | undefined {
  if (!password) return "Crea una contraseña.";
  if (password.length < MIN_PASSWORD_LENGTH) return `Usa al menos ${MIN_PASSWORD_LENGTH} caracteres.`;
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
    return "Incluye al menos una mayúscula, una minúscula y un número.";
  }
  return undefined;
}

/** Cognito emails codes of 6 digits. */
const CODE = /^\d{6}$/;

export function validateCode(code: string): string | undefined {
  const value = code.trim();
  if (!value) return "Escribe el código que te enviamos por correo.";
  if (!CODE.test(value)) return "El código tiene 6 dígitos.";
  return undefined;
}

export interface ResetValues {
  code: string;
  password: string;
}

export type ResetErrors = Partial<Record<keyof ResetValues, string>>;

export function validateReset({ code, password }: ResetValues): ResetErrors {
  const errors: ResetErrors = {};
  const codeError = validateCode(code);
  if (codeError) errors.code = codeError;
  const passwordError = validateNewPassword(password);
  if (passwordError) errors.password = passwordError;
  return errors;
}
