"use server";

import { redirect } from "next/navigation";

import { ROUTES } from "@/lib/routes";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { backendRequest, isBackendError } from "@/lib/server/backend";
import {
  ENDPOINTS,
  type AuthTokens,
  type LoginRequest,
  type LogoutRequest,
  type RegisterRequest,
} from "@/lib/server/contracts";
import { clearSessionCookies, readSessionTokens, setSessionCookies } from "@/lib/server/session";

import { hasErrors, validateLogin, validateRegister } from "./validation";

/**
 * Server Actions of the access views. They validate again on the server, call the backend, store
 * or remove the session cookies and redirect. The tokens never leave the server: the forms only get
 * back the errors to show. Next checks the Origin of every Server Action call.
 */

export interface AccessResult {
  fieldErrors?: { email?: string; password?: string };
  /** Error that belongs to no field (backend down, unexpected answer). */
  formError?: string;
}

const MESSAGES = {
  invalidCredentials: "El correo o la contraseña no son correctos.",
  emailTaken: "Ya existe una cuenta con este correo. Inicia sesión.",
  invalidData: "Revisa tus datos e inténtalo de nuevo.",
  unavailable: "No pudimos conectar con el servidor. Inténtalo de nuevo en unos minutos.",
} as const;

function resultOf(error: unknown): AccessResult {
  if (!isBackendError(error) || error.kind !== "http") return { formError: MESSAGES.unavailable };
  switch (error.code) {
    case "invalid_credentials":
      return { fieldErrors: { password: MESSAGES.invalidCredentials } };
    case "email_taken":
      return { fieldErrors: { email: MESSAGES.emailTaken } };
    case "validation_failed":
      return { formError: MESSAGES.invalidData };
    default:
      return { formError: MESSAGES.unavailable };
  }
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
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
    const tokens = await backendRequest<AuthTokens>(ENDPOINTS.login, {
      method: "POST",
      body: values satisfies LoginRequest,
    });
    await setSessionCookies(tokens);
  } catch (error) {
    return resultOf(error);
  }
  redirect(safeRedirectPath(input?.next));
}

export interface SignUpInput extends SignInInput {
  noticeRead: boolean;
}

export async function signUp(input: SignUpInput): Promise<AccessResult> {
  const values = {
    email: text(input?.email).trim(),
    password: text(input?.password),
    noticeRead: input?.noticeRead === true,
  };
  const errors = validateRegister(values);
  if (hasErrors(errors)) return { fieldErrors: errors };
  try {
    const tokens = await backendRequest<AuthTokens>(ENDPOINTS.register, {
      method: "POST",
      body: {
        email: values.email,
        password: values.password,
        privacyNoticeRead: values.noticeRead,
      } satisfies RegisterRequest,
    });
    await setSessionCookies(tokens);
  } catch (error) {
    return resultOf(error);
  }
  redirect(safeRedirectPath(input?.next));
}

/** "Continuar sin cuenta": a guest session, so the journey can be saved without an account. */
export async function continueAsGuest(next?: string): Promise<AccessResult> {
  try {
    const tokens = await backendRequest<AuthTokens>(ENDPOINTS.guest, { method: "POST", body: {} });
    await setSessionCookies(tokens);
  } catch (error) {
    return resultOf(error);
  }
  redirect(safeRedirectPath(next));
}

/** "Cerrar sesión": tells the backend (best effort), removes the cookies and goes to the login. */
export async function signOut(): Promise<void> {
  const { accessToken, refreshToken } = await readSessionTokens();
  if (refreshToken) {
    try {
      // No renewal here: it would rotate the refresh token that is being revoked.
      await backendRequest(ENDPOINTS.logout, {
        method: "POST",
        body: { refreshToken } satisfies LogoutRequest,
        token: accessToken,
      });
    } catch {
      // The cookies are removed anyway: the user asked to leave.
    }
  }
  await clearSessionCookies();
  redirect(ROUTES.login);
}
