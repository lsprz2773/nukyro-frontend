import { describe, expect, it } from "vitest";

import { decideProxy, isProtectedPath } from "./access-policy";

const request = (overrides: Partial<Parameters<typeof decideProxy>[0]> = {}) => ({
  pathname: "/pretest",
  pathWithSearch: "/pretest",
  method: "GET",
  hasAccessCookie: false,
  hasRefreshCookie: false,
  ...overrides,
});

describe("access policy", () => {
  it("protects every page of the journey but not the welcome and access views", () => {
    for (const path of ["/instructions", "/pretest", "/case", "/case/simulator", "/posttest", "/transfer", "/summary"]) {
      expect(isProtectedPath(path)).toBe(true);
    }
    for (const path of ["/", "/login", "/register", "/design-system", "/playground", "/cases"]) {
      expect(isProtectedPath(path)).toBe(false);
    }
  });

  it("sends a journey page without a session to the login, with the way back", () => {
    expect(decideProxy(request({ pathWithSearch: "/pretest?step=2" }))).toEqual({
      action: "redirect",
      to: "/login?next=%2Fpretest%3Fstep%3D2",
    });
  });

  it("lets a session in", () => {
    expect(decideProxy(request({ hasAccessCookie: true, hasRefreshCookie: true }))).toEqual({ action: "next" });
  });

  it("renews an expired access cookie through /api/auth/refresh", () => {
    expect(decideProxy(request({ pathname: "/", pathWithSearch: "/", hasRefreshCookie: true }))).toEqual({
      action: "redirect",
      to: "/api/auth/refresh?next=%2F",
    });
  });

  it("leaves Server Action posts alone (they renew by themselves)", () => {
    expect(decideProxy(request({ method: "POST", hasRefreshCookie: true }))).toEqual({ action: "next" });
  });

  it("never redirects a public page without a session", () => {
    expect(decideProxy(request({ pathname: "/login", pathWithSearch: "/login" }))).toEqual({ action: "next" });
  });
});
