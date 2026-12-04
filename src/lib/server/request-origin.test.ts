// @vitest-environment node
import { describe, expect, it } from "vitest";

import { hasForeignOrigin, isSameOriginRequest } from "./request-origin";

function request(method: string, headers: Record<string, string>) {
  return new Request("http://localhost:3000/api/session", {
    method,
    headers: { host: "localhost:3000", ...headers },
  });
}

describe("Origin check of the Route Handlers", () => {
  it("accepts the same origin and refuses another one", () => {
    expect(isSameOriginRequest(request("POST", { origin: "http://localhost:3000" }))).toBe(true);
    expect(isSameOriginRequest(request("POST", { origin: "https://evil.example" }))).toBe(false);
    expect(isSameOriginRequest(request("GET", { origin: "null" }))).toBe(false);
  });

  it("uses Sec-Fetch-Site when there is no Origin", () => {
    expect(isSameOriginRequest(request("GET", { "sec-fetch-site": "same-origin" }))).toBe(true);
    expect(isSameOriginRequest(request("GET", { "sec-fetch-site": "cross-site" }))).toBe(false);
    expect(isSameOriginRequest(request("GET", { "sec-fetch-site": "same-site" }))).toBe(false);
  });

  it("refuses unsafe methods that carry neither header", () => {
    expect(isSameOriginRequest(request("GET", {}))).toBe(true);
    expect(isSameOriginRequest(request("POST", {}))).toBe(false);
  });

  it("respects the host of a reverse proxy", () => {
    expect(
      isSameOriginRequest(request("POST", { origin: "https://nukyro.app", "x-forwarded-host": "nukyro.app" })),
    ).toBe(true);
  });

  it("only flags a foreign Origin for navigation endpoints", () => {
    expect(hasForeignOrigin(request("GET", {}))).toBe(false);
    expect(hasForeignOrigin(request("GET", { "sec-fetch-site": "cross-site" }))).toBe(false);
    expect(hasForeignOrigin(request("GET", { origin: "https://evil.example" }))).toBe(true);
  });
});
