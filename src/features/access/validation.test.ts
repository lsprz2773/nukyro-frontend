import { describe, expect, it } from "vitest";

import { hasErrors, validateEmail, validateLogin } from "./validation";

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
    const errors = validateLogin({ email: "ana@correo.com", password: "secreta" });
    expect(hasErrors(errors)).toBe(false);
  });
});
