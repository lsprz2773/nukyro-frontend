import { describe, expect, it } from "vitest";

import { hasErrors, validateEmail, validateLogin, validateRegister, validateCode, validateReset } from "./validation";

// Built at runtime: sample values only, never real credentials.
const SHORT = "a".repeat(5);
const LONG_ENOUGH = "Aa1".repeat(4);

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
  it("asks for a nickname, an email and a password of at least 10 characters", () => {
    expect(validateRegister({ nickname: "", email: "", password: "" })).toEqual({
      nickname: "Escribe cómo quieres que te llamemos.",
      email: "Escribe tu correo electrónico.",
      password: "Crea una contraseña.",
    });
    expect(validateRegister({ nickname: "Ana", email: "ana@correo.com", password: SHORT })).toEqual({
      password: "Usa al menos 10 caracteres.",
    });
  });

  it("limits the nickname to the 40 characters the backend accepts", () => {
    expect(validateRegister({ nickname: "a".repeat(41), email: "ana@correo.com", password: LONG_ENOUGH })).toEqual({
      nickname: "Usa como máximo 40 caracteres.",
    });
    expect(validateRegister({ nickname: "  ", email: "ana@correo.com", password: LONG_ENOUGH }).nickname).toBe(
      "Escribe cómo quieres que te llamemos.",
    );
  });

  it("accepts a complete account", () => {
    const errors = validateRegister({ nickname: "Ana", email: "ana@correo.com", password: LONG_ENOUGH });
    expect(hasErrors(errors)).toBe(false);
  });
});

describe("code validation", () => {
  it("asks for the 6 digits of the emailed code", () => {
    expect(validateCode("")).toBe("Escribe el código que te enviamos por correo.");
    expect(validateCode("12345")).toBe("El código tiene 6 dígitos.");
    expect(validateCode("12a456")).toBe("El código tiene 6 dígitos.");
    expect(validateCode(" 123456 ")).toBeUndefined();
  });

  it("checks the code and the new password of a reset", () => {
    expect(validateReset({ code: "", password: SHORT })).toEqual({
      code: "Escribe el código que te enviamos por correo.",
      password: "Usa al menos 10 caracteres.",
    });
    expect(validateReset({ code: "123456", password: LONG_ENOUGH })).toEqual({});
  });
});

describe("password policy", () => {
  it("asks for an uppercase, a lowercase and a digit, as the Cognito pool does", () => {
    const message = "Incluye al menos una mayúscula, una minúscula y un número.";
    expect(validateRegister({ nickname: "Ana", email: "ana@correo.com", password: "a".repeat(12) })).toEqual({
      password: message,
    });
    expect(validateReset({ code: "123456", password: "A1".repeat(6) })).toEqual({ password: message });
  });
});
