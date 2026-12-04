import { getNoticeContent } from "@/lib/server/entry";
import { forbidden, isSameOriginRequest } from "@/lib/server/request-origin";

/**
 * `GET /api/notice`: the privacy notice and the terms in force, from `GET /entry` of the backend.
 * The access views (Client Components) open the notice from their header and ask it here. It is
 * public data; 502 when the backend cannot be asked.
 */
export async function GET(request: Request) {
  if (!isSameOriginRequest(request)) return forbidden();
  const notice = await getNoticeContent();
  return Response.json(notice ?? { error: "unavailable" }, {
    status: notice ? 200 : 502,
    headers: { "Cache-Control": "no-store" },
  });
}
