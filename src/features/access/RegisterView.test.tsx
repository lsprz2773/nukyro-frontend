import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock, routerMock } from "@/test/next-navigation";

import { signUp } from "./actions";
import { RegisterView } from "./RegisterView";

vi.mock("next/navigation", () => navigationMock);
vi.mock("./actions", () => ({ signIn: vi.fn(), signUp: vi.fn(), continueWithoutAccount: vi.fn() }));

// Built at runtime: sample values only, never real credentials.
const PASSWORD = "Aa1".repeat(4);

describe("RegisterView", () => {
  beforeEach(() => {
    routerMock.push.mockClear();
    vi.mocked(signUp).mockReset();
  });

  it("renders the register card with the nickname field", () => {
    render(<RegisterView />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("heading", { name: "Crea tu cuenta" })).toBeInTheDocument();
    expect(desktop.getByText("REGISTRO EN NUKYRO")).toBeInTheDocument();
    expect(desktop.getByLabelText("Apodo")).toHaveValue("");
    expect(desktop.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(layout("mobile").getByText("Tu experiencia comienza aquí")).toBeInTheDocument();
  });

  it("asks for a password of at least 10 characters", async () => {
    render(<RegisterView />);
    const desktop = layout("desktop");
    await userEvent.type(desktop.getByLabelText("Apodo"), "Ana");
    await userEvent.type(desktop.getByLabelText("Correo electrónico"), "ana@correo.com");
    await userEvent.type(desktop.getByLabelText("Contraseña"), "corta");
    await userEvent.click(desktop.getByRole("button", { name: "Crear cuenta" }));
    expect(desktop.getByText("Usa al menos 10 caracteres.")).toBeInTheDocument();
    expect(signUp).not.toHaveBeenCalled();
  });

  it("creates the account with its nickname", async () => {
    render(<RegisterView />);
    const mobile = layout("mobile");
    await userEvent.type(mobile.getByLabelText("Apodo"), "Ana");
    await userEvent.type(mobile.getByLabelText("Correo electrónico"), "ana@correo.com");
    await userEvent.type(mobile.getByLabelText("Contraseña"), PASSWORD);
    await userEvent.click(mobile.getByRole("button", { name: "Crear cuenta" }));
    expect(signUp).toHaveBeenCalledWith({
      nickname: "Ana",
      email: "ana@correo.com",
      password: PASSWORD,
      next: undefined,
    });
  });

  it("shows that the email is already registered", async () => {
    vi.mocked(signUp).mockResolvedValue({
      fieldErrors: { email: "Ya existe una cuenta con este correo. Inicia sesión." },
    });
    render(<RegisterView />);
    const desktop = layout("desktop");
    await userEvent.type(desktop.getByLabelText("Apodo"), "Ana");
    await userEvent.type(desktop.getByLabelText("Correo electrónico"), "ana@correo.com");
    await userEvent.type(desktop.getByLabelText("Contraseña"), PASSWORD);
    await userEvent.click(desktop.getByRole("button", { name: "Crear cuenta" }));
    expect(await desktop.findByText("Ya existe una cuenta con este correo. Inicia sesión.")).toBeInTheDocument();
    await waitFor(() => expect(desktop.getByLabelText("Correo electrónico")).toHaveFocus());
  });

  it("links to the login and opens the privacy notice in place", async () => {
    render(<RegisterView />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("link", { name: "Inicia sesión" })).toHaveAttribute("href", "/login");
    await userEvent.click(desktop.getAllByRole("button", { name: "Aviso de privacidad" })[0]);
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Entidad responsable");
    await userEvent.click(within(dialog).getByRole("button", { name: "Volver" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
