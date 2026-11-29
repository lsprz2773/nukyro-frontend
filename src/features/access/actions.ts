"use server";

import { redirect } from "next/navigation";

import { ROUTES } from "@/lib/routes";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { backendCall, isBackendError } from "@/lib/server/backend";
import { ENDPOINTS, type LoginRequest, type LoginResponse } from "@/lib/server/contracts";
import { identityProvider, isIdentityError } from "@/lib/server/identity-provider";
import {
  applyParticipantCookie,
  clearSessionCookies,
  readCredentials,
  setIdentityCookie,
} from "@/lib/server/session";

import { hasErrors, validateLogin, validateRegister } from "./validation";

/**
 * Server Actions of the access views. They validate again on the server, get the identity token
 * from the identity provider, open the account in the backend (`POST /account/login`) and keep the
 * token in an httpOnly cookie. The token never leaves the server: the forms only get back the
 * errors to show. Next checks the Origin of every Server Action call.
 */

export interface AccessResult {
  fieldErrors?: { email?: string; password?: string; nickname?: string };
  /** Error that belongs to no field (backend down, blocked account…). */
  formError?: string;
}

const MESSAGES = {
  invalidCredentials: "El correo o la contraseña no son correctos.",
  emailTaken: "Ya existe una cuenta con este correo. Inicia sesión.",
  accountBlocked: "Tu cuenta no está disponible. Escribe al equipo de Nukyro para revisarla.",
  emailNotVerified: "Confirma tu correo electrónico antes de iniciar sesión.",
  invalidData: "Revisa tus datos e inténtalo de nuevo.",
  unavailable: "No pudimos conectar con el servidor. Inténtalo de nuevo en unos minutos.",
} as const;

function resultOf(error: unknown): AccessResult {
  if (isIdentityError(error)) {
    if (error.code === "invalid_credentials") return { fieldErrors: { password: MESSAGES.invalidCredentials } };
    if (error.code === "email_taken") return { fieldErrors: { email: MESSAGES.emailTaken } };
    return { formError: MESSAGES.unavailable };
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
async function openAccount(token: string): Promise<LoginResponse> {
  const { participant } = await readCredentials();
  const result = await backendCall<LoginResponse>(ENDPOINTS.accountLogin, {
    method: "POST",
    body: { newsletter_opt_in: false, surveys_opt_in: false } satisfies LoginRequest,
    token,
    participant,
  });
  await setIdentityCookie(token);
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
  try {
    await openAccount(await identityProvider().signIn(values));
  } catch (error) {
    return resultOf(error);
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
  try {
    await openAccount(await identityProvider().signUp(values));
  } catch (error) {
    return resultOf(error);
  }
  redirect(safeRedirectPath(input?.next));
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
