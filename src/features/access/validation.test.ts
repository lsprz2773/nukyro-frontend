import { describe, expect, it } from "vitest";

import { hasErrors, validateEmail, validateLogin, validateRegister } from "./validation";

// Built at runtime: sample values only, never real credentials.
const SHORT = "a".repeat(5);
const LONG_ENOUGH = "a".repeat(10);

describe("access form validation", () => {
  it("asks for the email and checks its format", () => {
    expect(validateEmail("")).toBe("Escribe tu correo electrónico.");
    expect(validateEmail("   ")).toBe("Escribe tu correo electrónico.");
    expect(validateEmail("ana@")).toMatch(/Revisa el formato/);
    expect(validateEmail(" ana@correo.com ")).toBeUndefined();
  });

  it("asks for both login fields", () => {
    const errors = validateLogin({ email: "", password: "" });
    expect(errors).toEqual({
      email: "Escribe tu correo electrónico.",
      password: "Escribe tu contraseña.",
    });
    expect(hasErrors(errors)).toBe(true);
  });

  it("accepts a filled login", () => {
    const errors = validateLogin({ email: "ana@correo.com", password: SHORT });
    expect(hasErrors(errors)).toBe(false);
  });
});

describe("register validation", () => {
  it("asks for an email and a password of at least 8 characters", () => {
    expect(validateRegister({ email: "", password: "", noticeRead: false })).toEqual({
      email: "Escribe tu correo electrónico.",
      password: "Crea una contraseña.",
    });
    expect(validateRegister({ email: "ana@correo.com", password: SHORT, noticeRead: false })).toEqual({
      password: "Usa al menos 8 caracteres.",
    });
  });

  it("does not require reading the privacy notice", () => {
    const errors = validateRegister({ email: "ana@correo.com", password: LONG_ENOUGH, noticeRead: false });
    expect(hasErrors(errors)).toBe(false);
  });
});
