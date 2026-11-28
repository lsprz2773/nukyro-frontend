import { render, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock, routerMock } from "@/test/next-navigation";

import { LoginView } from "./LoginView";

vi.mock("next/navigation", () => navigationMock);

describe("LoginView", () => {
  beforeEach(() => routerMock.push.mockClear());

  it("renders the desktop and mobile designs", () => {
    render(<LoginView />);
    expect(layout("desktop").getByRole("heading", { name: "Inicia sesión" })).toBeInTheDocument();
    expect(layout("desktop").getByRole("heading", { name: "Acceso a tu cuenta" })).toBeInTheDocument();
    expect(layout("mobile").getByRole("heading", { name: "Inicia sesión", level: 1 })).toBeInTheDocument();
    expect(layout("mobile").getByText("Retoma tu experiencia")).toBeInTheDocument();
  });

  it("shows field errors when the form is sent empty", async () => {
    render(<LoginView />);
    const desktop = layout("desktop");
    await userEvent.click(desktop.getByRole("button", { name: "Iniciar sesión" }));
    expect(desktop.getByLabelText("Correo electrónico")).toHaveAttribute("aria-invalid", "true");
    expect(desktop.getByText("Escribe tu correo electrónico.")).toBeInTheDocument();
    expect(desktop.getByText("Escribe tu contraseña.")).toBeInTheDocument();
    expect(routerMock.push).not.toHaveBeenCalled();
  });

  it("moves the focus to the first field with an error", async () => {
    render(<LoginView />);
    const desktop = layout("desktop");
    await userEvent.type(desktop.getByLabelText("Correo electrónico"), "tu@correo.com");
    await userEvent.click(desktop.getByRole("button", { name: "Iniciar sesión" }));
    await waitFor(() => expect(desktop.getByLabelText("Contraseña")).toHaveFocus());
  });

  it("clears the error of a field when it is edited", async () => {
    render(<LoginView />);
    const desktop = layout("desktop");
    await userEvent.click(desktop.getByRole("button", { name: "Iniciar sesión" }));
    await userEvent.type(desktop.getByLabelText("Correo electrónico"), "a");
    expect(desktop.queryByText("Escribe tu correo electrónico.")).not.toBeInTheDocument();
  });

  it("goes to the welcome view with valid data (no backend yet)", async () => {
    render(<LoginView />);
    const mobile = layout("mobile");
    await userEvent.type(mobile.getByLabelText("Correo electrónico"), "ana@correo.com");
    await userEvent.type(mobile.getByLabelText("Contraseña"), "secreta");
    await userEvent.click(mobile.getByRole("button", { name: "Iniciar sesión" }));
    expect(routerMock.push).toHaveBeenCalledWith("/");
  });

  it("shows and hides the password on mobile", async () => {
    render(<LoginView />);
    const mobile = layout("mobile");
    const password = mobile.getByLabelText("Contraseña");
    expect(password).toHaveAttribute("type", "password");
    await userEvent.click(mobile.getByRole("button", { name: "Mostrar contraseña" }));
    expect(password).toHaveAttribute("type", "text");
    await userEvent.click(mobile.getByRole("button", { name: "Ocultar contraseña" }));
    expect(password).toHaveAttribute("type", "password");
  });
});
