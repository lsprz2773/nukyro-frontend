/** Notices of the login after a step of the account (`/login?notice=<query>`). No personal data. */
export const CONFIRMED_NOTICE_QUERY = "account-confirmed";
export const PASSWORD_RESET_NOTICE_QUERY = "password-reset";

const NOTICES: Record<string, string> = {
  [CONFIRMED_NOTICE_QUERY]: "Tu cuenta quedó confirmada. Inicia sesión para continuar.",
  [PASSWORD_RESET_NOTICE_QUERY]: "Tu contraseña cambió. Inicia sesión con la nueva.",
};

export function loginNoticeOf(query: unknown): string | undefined {
  const value = Array.isArray(query) ? query[0] : query;
  return typeof value === "string" ? NOTICES[value] : undefined;
}
