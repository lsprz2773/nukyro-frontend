import { afterEach, describe, expect, it } from "vitest";

import {
  MOTION_INIT_SCRIPT,
  MOTION_STORAGE_KEY,
  readMotionPreference,
  resolveMotion,
  setMotionPreference,
} from "./motion";

describe("motion preference", () => {
  afterEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.motion;
    delete document.documentElement.dataset.motionPreference;
  });

  it("resolves the mode from the preference and the OS setting", () => {
    expect(resolveMotion("system", false)).toBe("full");
    expect(resolveMotion("system", true)).toBe("reduced");
    expect(resolveMotion("reduced", false)).toBe("reduced");
    expect(resolveMotion("none", true)).toBe("none");
  });

  it("saves the choice and applies it to the page", () => {
    setMotionPreference("none");
    expect(window.localStorage.getItem(MOTION_STORAGE_KEY)).toBe("none");
    expect(document.documentElement.dataset.motion).toBe("none");
    expect(readMotionPreference()).toBe("none");
    setMotionPreference("system");
    expect(window.localStorage.getItem(MOTION_STORAGE_KEY)).toBeNull();
    expect(document.documentElement.dataset.motion).toBe("full");
  });

  it("applies the stored choice before the page paints", () => {
    window.localStorage.setItem(MOTION_STORAGE_KEY, "reduced");
    new Function(MOTION_INIT_SCRIPT)();
    expect(document.documentElement.dataset.motion).toBe("reduced");
    expect(document.documentElement.dataset.motionPreference).toBe("reduced");
  });

  it("ignores unknown stored values", () => {
    window.localStorage.setItem(MOTION_STORAGE_KEY, "fast");
    expect(readMotionPreference()).toBe("system");
  });
});
