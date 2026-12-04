import { describe, expect, it } from "vitest";

import { loginPathFor, safeRedirectPath } from "./safe-redirect";

describe("safeRedirectPath", () => {
  it("keeps paths of this app with their query", () => {
    expect(safeRedirectPath("/pretest")).toBe("/pretest");
    expect(safeRedirectPath("/case/simulator?step=2")).toBe("/case/simulator?step=2");
  });

  it("refuses other origins and tricks that leave the app", () => {
    for (const value of ["https://evil.com", "//evil.com", "/\\evil.com", "javascript:alert(1)", "pretest", ""]) {
      expect(safeRedirectPath(value)).toBe("/");
    }
    expect(safeRedirectPath(null)).toBe("/");
  });

  it("does not send back to the access views or the API", () => {
    expect(safeRedirectPath("/login")).toBe("/");
    expect(safeRedirectPath("/register?next=/x")).toBe("/");
    expect(safeRedirectPath("/api/session")).toBe("/");
  });
});

describe("loginPathFor", () => {
  it("adds the way back only when there is one", () => {
    expect(loginPathFor("/summary")).toBe("/login?next=%2Fsummary");
    expect(loginPathFor("/")).toBe("/login");
  });
});
