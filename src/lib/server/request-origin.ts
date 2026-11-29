import "server-only";

/**
 * CSRF check of the Route Handlers. Server Actions already compare `Origin` with the host; Route
 * Handlers must do it by hand.
 *
 * - With an `Origin` header (every non-GET request of a browser, and cross-origin GETs), its host
 *   must be the host of this app.
 * - Without it, `Sec-Fetch-Site` (sent by current browsers) must not be `cross-site` or
 *   `same-site`.
 * - Unsafe methods (POST, PUT…) with neither header are refused.
 */
export function isSameOriginRequest(request: Request): boolean {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  const site = request.headers.get("sec-fetch-site");
  if (site) return site === "same-origin" || site === "none";
  return request.method === "GET" || request.method === "HEAD";
}

/** Only a foreign `Origin` header is refused (for endpoints reached by top-level navigation). */
export function hasForeignOrigin(request: Request): boolean {
  return request.headers.has("origin") && !isSameOriginRequest(request);
}

export function forbidden(): Response {
  return Response.json({ error: "forbidden" }, { status: 403, headers: { "Cache-Control": "no-store" } });
}
