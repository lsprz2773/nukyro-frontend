import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock, routerMock } from "@/test/next-navigation";

import { RegisterView } from "./RegisterView";

vi.mock("next/navigation", () => navigationMock);

describe("RegisterView", () => {
  beforeEach(() => routerMock.push.mockClear());

  it("renders the register card with the notice unchecked", () => {
    render(<RegisterView />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("heading", { name: "Crea tu cuenta" })).toBeInTheDocument();
    expect(desktop.getByText("REGISTRO EN NUKYRO")).toBeInTheDocument();
    expect(desktop.getByRole("checkbox", { name: /He leído el/ })).not.toBeChecked();
    expect(layout("mobile").getByText("Tu experiencia comienza aquí")).toBeInTheDocument();
  });

  it("asks for a password of at least 8 characters", async () => {
    render(<RegisterView />);
    const desktop = layout("desktop");
    await userEvent.type(desktop.getByLabelText("Correo electrónico"), "ana@correo.com");
    await userEvent.type(desktop.getByLabelText("Contraseña"), "corta");
    await userEvent.click(desktop.getByRole("button", { name: "Crear cuenta" }));
    expect(desktop.getByText("Usa al menos 8 caracteres.")).toBeInTheDocument();
    expect(routerMock.push).not.toHaveBeenCalled();
  });

  it("creates the account without reading the notice (it is optional)", async () => {
    render(<RegisterView />);
    const mobile = layout("mobile");
    await userEvent.type(mobile.getByLabelText("Correo electrónico"), "ana@correo.com");
    await userEvent.type(mobile.getByLabelText("Contraseña"), "suficiente");
    await userEvent.click(mobile.getByRole("button", { name: "Crear cuenta" }));
    expect(routerMock.push).toHaveBeenCalledWith("/");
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
