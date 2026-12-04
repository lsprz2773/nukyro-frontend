import { describe, expect, it } from "vitest";

import { decideProxy, isProtectedPath } from "./access-policy";

const request = (overrides: Partial<Parameters<typeof decideProxy>[0]> = {}) => ({
  pathname: "/pretest",
  pathWithSearch: "/pretest",
  hasIdentityCookie: false,
  hasParticipantCookie: false,
  ...overrides,
});

describe("access policy", () => {
  it("protects every page of the journey after the instructions", () => {
    for (const path of ["/pretest", "/case", "/case/simulator", "/posttest", "/transfer", "/summary", "/my-data"]) {
      expect(isProtectedPath(path)).toBe(true);
    }
  });

  it("keeps the welcome, access and instructions views public", () => {
    for (const path of ["/", "/login", "/register", "/instructions", "/design-system", "/playground", "/cases"]) {
      expect(isProtectedPath(path)).toBe(false);
    }
  });

  it("sends a journey page without a session to the login, with the way back", () => {
    expect(decideProxy(request({ pathWithSearch: "/pretest?step=2" }))).toEqual({
      action: "redirect",
      to: "/login?next=%2Fpretest%3Fstep%3D2",
    });
  });

  it("lets an account in", () => {
    expect(decideProxy(request({ hasIdentityCookie: true }))).toEqual({ action: "next" });
  });

  it("lets a participant without an account in", () => {
    expect(decideProxy(request({ hasParticipantCookie: true }))).toEqual({ action: "next" });
  });

  it("never redirects a public page without a session", () => {
    expect(decideProxy(request({ pathname: "/instructions", pathWithSearch: "/instructions" }))).toEqual({
      action: "next",
    });
  });
});
