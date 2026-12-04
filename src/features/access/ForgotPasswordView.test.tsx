import { render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock } from "@/test/next-navigation";

import { requestPasswordReset, resetPassword } from "./actions";
import { ForgotPasswordView } from "./ForgotPasswordView";

vi.mock("next/navigation", () => navigationMock);
vi.mock("./actions", () => ({
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
  continueWithoutAccount: vi.fn(),
}));

// Built at runtime: sample values only, never real credentials.
const PASSWORD = "Bb2".repeat(4);
const SENT = "Si hay una cuenta con ese correo, te enviamos un código para crear una contraseña nueva.";

describe("ForgotPasswordView", () => {
  beforeEach(() => {
    vi.mocked(requestPasswordReset).mockReset().mockResolvedValue({ notice: SENT });
    vi.mocked(resetPassword).mockReset().mockResolvedValue({ fieldErrors: { code: "El código no es correcto." } });
  });

  it("sends the code, then the new password with it", async () => {
    render(<ForgotPasswordView />);
    const desktop = layout("desktop");
    await userEvent.type(desktop.getByLabelText("Correo electrónico"), "ana@correo.com");
    await userEvent.click(desktop.getByRole("button", { name: "Enviar código" }));
    expect(requestPasswordReset).toHaveBeenCalledWith({ email: "ana@correo.com" });
    await waitFor(() => expect(desktop.getByRole("heading", { name: "Crea una contraseña nueva" })).toBeInTheDocument());
    expect(desktop.getByRole("status")).toHaveTextContent(SENT);

    await userEvent.type(desktop.getByLabelText("Código de verificación"), "12a3456");
    await userEvent.type(desktop.getByLabelText("Contraseña nueva"), PASSWORD);
    expect(desktop.getByLabelText("Código de verificación")).toHaveValue("123456");
    await userEvent.click(desktop.getByRole("button", { name: "Cambiar contraseña" }));
    expect(resetPassword).toHaveBeenCalledWith({ code: "123456", password: PASSWORD });
    await waitFor(() => expect(desktop.getByText("El código no es correcto.")).toBeInTheDocument());
  });

  it("checks the fields before calling the server", async () => {
    render(<ForgotPasswordView />);
    const desktop = layout("desktop");
    await userEvent.click(desktop.getByRole("button", { name: "Enviar código" }));
    expect(desktop.getByText("Escribe tu correo electrónico.")).toBeInTheDocument();
    expect(requestPasswordReset).not.toHaveBeenCalled();
  });
});
