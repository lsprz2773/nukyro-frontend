import { isBackendError } from "@/lib/server/backend";
import { MY_DATA_FILENAME, exportMyData } from "@/lib/server/my-data";
import { forbidden, isSameOriginRequest } from "@/lib/server/request-origin";

/**
 * `GET /api/my-data`: "Descargar mis datos". The BFF asks the backend with the participant's
 * cookie and answers the JSON as a file; the backend's cookie and headers never reach the
 * browser. Only participants without an account can download (the backend answers 403 to an
 * account).
 */
export async function GET(request: Request) {
  if (!isSameOriginRequest(request)) return forbidden();
  try {
    const data = await exportMyData({ canWriteCookies: true });
    return new Response(JSON.stringify(data, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${MY_DATA_FILENAME}"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    const status = isBackendError(error) && error.kind === "http" ? error.status : 502;
    const code = status === 401 ? "unauthorized" : status === 403 ? "forbidden" : "unavailable";
    return Response.json({ error: code }, { status: status === 401 || status === 403 ? status : 502, headers: { "Cache-Control": "no-store" } });
  }
}
