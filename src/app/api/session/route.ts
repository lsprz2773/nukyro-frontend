import { getSessionSummary } from "@/lib/server/auth";
import { forbidden, isSameOriginRequest } from "@/lib/server/request-origin";
import type { SessionSummary } from "@/lib/session-summary";

/**
 * `GET /api/session`: who is signed in, for the client menus (rail user menu and mobile menu),
 * which are Client Components on every page. It answers a `SessionSummary`, never a token.
 * A Route Handler can write cookies, so a credential the backend refuses is removed here.
 */
export async function GET(request: Request) {
  if (!isSameOriginRequest(request)) return forbidden();
  let summary: SessionSummary;
  try {
    summary = await getSessionSummary({ canWriteCookies: true });
  } catch {
    summary = { status: "error" };
  }
  return Response.json(summary, {
    status: summary.status === "error" ? 502 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
