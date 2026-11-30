"use server";

import { redirect } from "next/navigation";

import { ROUTES } from "@/lib/routes";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { backendCall, isBackendError } from "@/lib/server/backend";
import { ENDPOINTS, type LoginRequest, type LoginResponse } from "@/lib/server/contracts";
import { identityProvider, isIdentityError, type Tokens } from "@/lib/server/identity-provider";
import {
  applyParticipantCookie,
  clearPendingEmail,
  clearSessionCookies,
  readCredentials,
  readPendingEmail,
  setAccountCookies,
  setPendingEmail,
} from "@/lib/server/session";

import { CONFIRMED_NOTICE_QUERY, PASSWORD_RESET_NOTICE_QUERY } from "./notices";
import { hasErrors, validateCode, validateEmail, validateLogin, validateRegister, validateReset } from "./validation";

/**
 * Server Actions of the access views. They validate again on the server, get the identity token
 * from the identity provider, open the account in the backend (`POST /account/login`) and keep the
 * token in an httpOnly cookie. The token never leaves the server: the forms only get back the
 * errors to show. Next checks the Origin of every Server Action call.
 */

export interface AccessResult {
  fieldErrors?: { email?: string; password?: string; nickname?: string; code?: string };
  /** Error that belongs to no field (backend down, blocked account…). */
  formError?: string;
  /** Confirmation of a step that did not leave the page (for example "code sent"). */
  notice?: string;
}

const MESSAGES = {
  invalidCredentials: "El correo o la contraseña no son correctos.",
  emailTaken: "Ya existe una cuenta con este correo. Inicia sesión.",
  accountBlocked: "Tu cuenta no está disponible. Escribe al equipo de Nukyro para revisarla.",
  emailNotVerified: "Confirma tu correo electrónico antes de iniciar sesión.",
  invalidData: "Revisa tus datos e inténtalo de nuevo.",
  unavailable: "No pudimos conectar con el servidor. Inténtalo de nuevo en unos minutos.",
  codeInvalid: "El código no es correcto. Revísalo en tu correo.",
  codeExpired: "El código venció. Pide uno nuevo.",
  passwordPolicy: "La contraseña no cumple los requisitos: al menos 10 caracteres, con una mayúscula, una minúscula y un número.",
  tooManyAttempts: "Hiciste muchos intentos. Espera unos minutos y vuelve a intentarlo.",
  pendingMissing: "No encontramos el correo de este paso. Vuelve a empezar.",
  codeSent: "Te enviamos un código nuevo. Revisa tu correo, también la carpeta de spam.",
  resetSent: "Si hay una cuenta con ese correo, te enviamos un código para crear una contraseña nueva.",
  notSupported: "Esta opción no está disponible en este entorno.",
} as const;

function resultOf(error: unknown): AccessResult {
  if (isIdentityError(error)) {
    switch (error.code) {
      case "invalid_credentials":
        return { fieldErrors: { password: MESSAGES.invalidCredentials } };
      case "email_taken":
        return { fieldErrors: { email: MESSAGES.emailTaken } };
      case "code_invalid":
        return { fieldErrors: { code: MESSAGES.codeInvalid } };
      case "code_expired":
        return { fieldErrors: { code: MESSAGES.codeExpired } };
      case "password_policy":
        return { fieldErrors: { password: MESSAGES.passwordPolicy } };
      case "too_many_attempts":
        return { formError: MESSAGES.tooManyAttempts };
      case "invalid_data":
        return { formError: MESSAGES.invalidData };
      case "not_supported":
        return { formError: MESSAGES.notSupported };
      default:
        return { formError: MESSAGES.unavailable };
    }
  }
  if (!isBackendError(error) || error.kind !== "http") return { formError: MESSAGES.unavailable };
  switch (error.code) {
    case "account_blocked":
      return { formError: MESSAGES.accountBlocked };
    case "email_not_verified":
      return { formError: MESSAGES.emailNotVerified };
    case "validation_error":
    case "http_error":
      return { formError: MESSAGES.invalidData };
    default:
      return { formError: MESSAGES.unavailable };
  }
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/**
 * Opens the account in the backend with its identity token and keeps the token. The backend moves
 * the progress of this browser (participant cookie) to the account and removes that cookie.
 */
async function openAccount(tokens: Tokens): Promise<LoginResponse> {
  const { participant } = await readCredentials();
  const result = await backendCall<LoginResponse>(ENDPOINTS.accountLogin, {
    method: "POST",
    body: { newsletter_opt_in: false, surveys_opt_in: false } satisfies LoginRequest,
    token: tokens.idToken,
    participant,
  });
  await setAccountCookies(tokens);
  await applyParticipantCookie(result.participant);
  return result.data;
}

export interface SignInInput {
  email: string;
  password: string;
  /** Page to go back to (`?next=` of the login), checked by `safeRedirectPath`. */
  next?: string;
}

export async function signIn(input: SignInInput): Promise<AccessResult> {
  const values = { email: text(input?.email).trim(), password: text(input?.password) };
  const errors = validateLogin(values);
  if (hasErrors(errors)) return { fieldErrors: errors };
  let unconfirmed = false;
  try {
    await openAccount(await identityProvider().signIn(values));
  } catch (error) {
    if (!isIdentityError(error) || error.code !== "not_confirmed") return resultOf(error);
    unconfirmed = true;
  }
  if (unconfirmed) {
    // The account never confirmed its email: a new code goes out and the form asks for it.
    await identityProvider().resendCode(values.email).catch(() => undefined);
    await setPendingEmail(values.email);
    redirect(ROUTES.confirmAccount);
  }
  redirect(safeRedirectPath(input?.next));
}

export interface SignUpInput extends SignInInput {
  nickname: string;
}

export async function signUp(input: SignUpInput): Promise<AccessResult> {
  const values = {
    email: text(input?.email).trim(),
    password: text(input?.password),
    nickname: text(input?.nickname).trim(),
  };
  const errors = validateRegister(values);
  if (hasErrors(errors)) return { fieldErrors: errors };
  let needsCode = false;
  try {
    const result = await identityProvider().signUp(values);
    if (result.status === "signed_in") await openAccount(result.tokens);
    else needsCode = true;
  } catch (error) {
    return resultOf(error);
  }
  if (needsCode) {
    // Cognito emailed a code. The email waits in an httpOnly cookie, never in the URL.
    await setPendingEmail(values.email);
    redirect(ROUTES.confirmAccount);
  }
  redirect(safeRedirectPath(input?.next));
}

/** "Confirmar cuenta": checks the emailed code and sends the person to sign in. */
export async function confirmAccount(input: { code: string }): Promise<AccessResult> {
  const code = text(input?.code).trim();
  const codeError = validateCode(code);
  if (codeError) return { fieldErrors: { code: codeError } };
  const email = await readPendingEmail();
  if (!email) return { formError: MESSAGES.pendingMissing };
  try {
    await identityProvider().confirmSignUp(email, code);
  } catch (error) {
    return resultOf(error);
  }
  await clearPendingEmail();
  redirect(`${ROUTES.login}?notice=${CONFIRMED_NOTICE_QUERY}`);
}

/** "Reenviar código" of the confirmation. */
export async function resendConfirmation(): Promise<AccessResult> {
  const email = await readPendingEmail();
  if (!email) return { formError: MESSAGES.pendingMissing };
  try {
    await identityProvider().resendCode(email);
  } catch (error) {
    return resultOf(error);
  }
  return { notice: MESSAGES.codeSent };
}

/**
 * First step of "¿Olvidaste tu contraseña?": emails a code. It answers the same whether or not the
 * account exists, so nobody can find out which emails have one.
 */
export async function requestPasswordReset(input: { email: string }): Promise<AccessResult> {
  const email = text(input?.email).trim();
  const emailError = validateEmail(email);
  if (emailError) return { fieldErrors: { email: emailError } };
  try {
    await identityProvider().forgotPassword(email);
  } catch (error) {
    if (!isIdentityError(error) || error.code !== "invalid_credentials") return resultOf(error);
  }
  await setPendingEmail(email);
  return { notice: MESSAGES.resetSent };
}

/** Second step: the code and the new password. Then the person signs in with it. */
export async function resetPassword(input: { code: string; password: string }): Promise<AccessResult> {
  const values = { code: text(input?.code).trim(), password: text(input?.password) };
  const errors = validateReset(values);
  if (hasErrors(errors)) return { fieldErrors: errors };
  const email = await readPendingEmail();
  if (!email) return { formError: MESSAGES.pendingMissing };
  try {
    await identityProvider().confirmForgotPassword(email, values.code, values.password);
  } catch (error) {
    return resultOf(error);
  }
  await clearPendingEmail();
  redirect(`${ROUTES.login}?notice=${PASSWORD_RESET_NOTICE_QUERY}`);
}

/**
 * "Continuar sin cuenta": there is nothing to create yet. The participant is born in the
 * instructions, when the three documents are accepted (`POST /participants`).
 */
export async function continueWithoutAccount(): Promise<void> {
  redirect(ROUTES.instructions);
}

/**
 * "Cerrar sesión": forgets the identity token (the backend keeps no session to close) and goes to
 * the login.
 */
export async function signOut(): Promise<void> {
  await clearSessionCookies();
  redirect(ROUTES.login);
}
