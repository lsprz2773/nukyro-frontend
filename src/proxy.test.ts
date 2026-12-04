// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { proxy } from "./proxy";

function request(path: string, cookies: Record<string, string>) {
  const cookie = Object.entries(cookies)
    .map(([name, value]) => `${name}=${value}`)
    .join("; ");
  return new NextRequest(`http://localhost:3000${path}`, { headers: { cookie } });
}

/** A JWT with the given claims (the proxy never checks the signature). */
function jwt(claims: object): string {
  const part = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${part({ alg: "RS256" })}.${part(claims)}.firma`;
}

describe("proxy: renewal of the Cognito identity token", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.stubEnv("SESSION_COOKIE_NAME", "s");
    vi.stubEnv("IDENTITY_PROVIDER", "cognito");
    vi.stubEnv("COGNITO_REGION", "us-east-1");
    vi.stubEnv("COGNITO_CLIENT_ID", "client-123");
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("renews an expired identity token and hands it to the page and the browser", async () => {
    const now = Math.floor(Date.now() / 1000);
    const renewed = jwt({ iat: now, exp: now + 3600 });
    fetchMock.mockResolvedValueOnce(Response.json({ AuthenticationResult: { IdToken: renewed } }));
    const response = await proxy(request("/summary", { s_refresh: "refresh-1" }));
    expect(response.status).toBe(200);
    expect(response.cookies.get("s")?.value).toBe(renewed);
    expect(response.headers.get("x-middleware-request-cookie") ?? response.headers.get("x-middleware-override-headers")).toBeTruthy();
  });

  it("drops a refused refresh token and sends a protected page to the login", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ __type: "NotAuthorizedException" }, { status: 400 }));
    const response = await proxy(request("/summary", { s_refresh: "vencido" }));
    expect(response.headers.get("location")).toContain("/login?next=%2Fsummary");
    expect(response.cookies.get("s_refresh")?.value).toBe("");
  });

  it("keeps the refresh token when Cognito does not answer", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));
    const response = await proxy(request("/", { s_refresh: "refresh-1" }));
    expect(response.cookies.get("s_refresh")).toBeUndefined();
  });

  it("does not call Cognito with a live identity token or another provider", async () => {
    await proxy(request("/summary", { s: jwt({}), s_refresh: "refresh-1" }));
    vi.stubEnv("IDENTITY_PROVIDER", "mock");
    await proxy(request("/summary", { s_refresh: "refresh-1" }));
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
