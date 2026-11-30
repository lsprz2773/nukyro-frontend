/**
 * Amazon Cognito, called from the server of Next (the BFF). It uses the JSON API of Cognito
 * directly with `fetch`: SignUp, ConfirmSignUp, InitiateAuth and the password reset need no AWS
 * signature, only the id of the public app client (no client secret). The password goes from this
 * server to Cognito over TLS and is never stored.
 *
 * Config: `COGNITO_REGION` and `COGNITO_CLIENT_ID` (server only). The app client must allow
 * `ALLOW_USER_PASSWORD_AUTH` and `ALLOW_REFRESH_TOKEN_AUTH`.
 *
 * Imported by `src/proxy.ts` (token refresh), so it must not import `server-only` modules.
 */

export type CognitoErrorCode =
  /** Wrong email or password (also an unknown email: the pool hides which one). */
  | "invalid_credentials"
  /** There is already an account with that email. */
  | "email_taken"
  /** The account exists but its email is not confirmed yet. */
  | "not_confirmed"
  /** The confirmation or reset code is wrong. */
  | "code_invalid"
  /** The code expired: a new one must be asked. */
  | "code_expired"
  /** The password does not follow the pool policy. */
  | "password_policy"
  /** Too many attempts: wait before trying again. */
  | "too_many_attempts"
  /** The request is not valid (for example a malformed email). */
  | "invalid_data"
  /** Cognito did not answer, or answered something unexpected. */
  | "unavailable"
  /** `COGNITO_REGION` or `COGNITO_CLIENT_ID` is missing. */
  | "not_configured";

export class CognitoError extends Error {
  readonly code: CognitoErrorCode;

  constructor(code: CognitoErrorCode, message: string) {
    super(message);
    this.name = "CognitoError";
    this.code = code;
  }
}

export function isCognitoError(error: unknown): error is CognitoError {
  return error instanceof CognitoError;
}

export interface CognitoTokens {
  idToken: string;
  /** Only on sign in; a refresh keeps the refresh token it was given. */
  refreshToken?: string;
}

/** Cognito exception name (after the `#` of `__type`) → our code. */
const ERRORS: Record<string, CognitoErrorCode> = {
  NotAuthorizedException: "invalid_credentials",
  UserNotFoundException: "invalid_credentials",
  UsernameExistsException: "email_taken",
  AliasExistsException: "email_taken",
  UserNotConfirmedException: "not_confirmed",
  CodeMismatchException: "code_invalid",
  ExpiredCodeException: "code_expired",
  InvalidPasswordException: "password_policy",
  LimitExceededException: "too_many_attempts",
  TooManyRequestsException: "too_many_attempts",
  TooManyFailedAttemptsException: "too_many_attempts",
  CodeDeliveryFailureException: "unavailable",
  InvalidParameterException: "invalid_data",
};

const TIMEOUT_MS = 8000;

function config(): { region: string; clientId: string } {
  const region = process.env.COGNITO_REGION ?? "";
  const clientId = process.env.COGNITO_CLIENT_ID ?? "";
  if (!region || !clientId) {
    throw new CognitoError("not_configured", "COGNITO_REGION or COGNITO_CLIENT_ID is not set.");
  }
  return { region, clientId };
}

/** One call to the Cognito Identity Provider API (`AWSCognitoIdentityProviderService.<target>`). */
async function call<T>(target: string, body: Record<string, unknown>): Promise<T> {
  const { region, clientId } = config();
  let response: Response;
  try {
    response = await fetch(`https://cognito-idp.${region}.amazonaws.com/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-amz-json-1.1",
        "X-Amz-Target": `AWSCognitoIdentityProviderService.${target}`,
      },
      body: JSON.stringify({ ClientId: clientId, ...body }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new CognitoError("unavailable", "Cognito could not be reached.");
  }
  const data = (await response.json().catch(() => null)) as Record<string, unknown> | null;
  if (!response.ok) {
    const type = typeof data?.__type === "string" ? data.__type.split("#").pop() ?? "" : "";
    throw new CognitoError(ERRORS[type] ?? "unavailable", `Cognito answered ${response.status} ${type}`.trim());
  }
  return (data ?? {}) as T;
}

interface AuthResponse {
  AuthenticationResult?: { IdToken?: string; RefreshToken?: string };
  ChallengeName?: string;
}

function tokensOf(response: AuthResponse): CognitoTokens {
  const result = response.AuthenticationResult;
  if (!result?.IdToken) {
    // A challenge (for example a new password required) is not part of this app's flows.
    throw new CognitoError("unavailable", `Cognito asked for ${response.ChallengeName ?? "an unknown step"}.`);
  }
  return { idToken: result.IdToken, refreshToken: result.RefreshToken };
}

/** Creates the account. Cognito emails a code that `confirmSignUp` checks. */
export async function cognitoSignUp(email: string, password: string, nickname: string): Promise<{ confirmed: boolean }> {
  const result = await call<{ UserConfirmed?: boolean }>("SignUp", {
    Username: email,
    Password: password,
    UserAttributes: [
      { Name: "email", Value: email },
      { Name: "nickname", Value: nickname },
    ],
  });
  return { confirmed: result.UserConfirmed === true };
}

export async function cognitoConfirmSignUp(email: string, code: string): Promise<void> {
  await call("ConfirmSignUp", { Username: email, ConfirmationCode: code });
}

export async function cognitoResendCode(email: string): Promise<void> {
  await call("ResendConfirmationCode", { Username: email });
}

export async function cognitoSignIn(email: string, password: string): Promise<CognitoTokens> {
  return tokensOf(
    await call<AuthResponse>("InitiateAuth", {
      AuthFlow: "USER_PASSWORD_AUTH",
      AuthParameters: { USERNAME: email, PASSWORD: password },
    }),
  );
}

/** A new identity token for a refresh token (30 days in the pool). */
export async function cognitoRefresh(refreshToken: string): Promise<CognitoTokens> {
  return tokensOf(
    await call<AuthResponse>("InitiateAuth", {
      AuthFlow: "REFRESH_TOKEN_AUTH",
      AuthParameters: { REFRESH_TOKEN: refreshToken },
    }),
  );
}

/** Emails a reset code. With an unknown email Cognito answers the same (no account disclosure). */
export async function cognitoForgotPassword(email: string): Promise<void> {
  await call("ForgotPassword", { Username: email });
}

export async function cognitoConfirmForgotPassword(email: string, code: string, password: string): Promise<void> {
  await call("ConfirmForgotPassword", { Username: email, ConfirmationCode: code, Password: password });
}
