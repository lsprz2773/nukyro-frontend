import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { SessionSummary } from "@/lib/session-summary";

import { MobileMenu } from "./MobileMenu";
import { UserMenu } from "./UserMenu";

vi.mock("@/features/access/actions", () => ({ signOut: vi.fn() }));

function answerSession(summary: SessionSummary) {
  const fetchMock = vi.fn().mockResolvedValue(Response.json(summary));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("account in the menus", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("asks /api/session when the rail menu opens and offers to sign out", async () => {
    const fetchMock = answerSession({ status: "user", email: "ana@correo.com", nickname: "Ana", hasParticipant: true, journey: "not-started" });
    render(<UserMenu />);
    expect(fetchMock).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Menú de usuario" }));
    expect(fetchMock).toHaveBeenCalledWith("/api/session", expect.objectContaining({ cache: "no-store" }));
    expect(await screen.findByText("Sesión iniciada como Ana (ana@correo.com).")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cerrar sesión" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Iniciar sesión" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mis datos" })).toHaveAttribute("href", "/my-data");
  });

  it("offers to sign in to a participant without an account", async () => {
    answerSession({ status: "participant", journey: "not-started" });
    render(<UserMenu />);
    await userEvent.click(screen.getByRole("button", { name: "Menú de usuario" }));
    expect(await screen.findByText("Participas sin cuenta desde este navegador.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Iniciar sesión" })).toHaveAttribute("href", "/login");
    expect(screen.queryByRole("button", { name: "Cerrar sesión" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mis datos" })).toHaveAttribute("href", "/my-data");
  });

  it("offers no data page to a visitor without a participant", async () => {
    answerSession({ status: "anonymous" });
    render(<UserMenu />);
    await userEvent.click(screen.getByRole("button", { name: "Menú de usuario" }));
    expect(await screen.findByText("Estás usando Nukyro sin iniciar sesión.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Mis datos" })).not.toBeInTheDocument();
  });

  it("shows the account in the mobile menu", async () => {
    answerSession({ status: "user", email: "ana@correo.com", nickname: "Ana", hasParticipant: true, journey: "not-started" });
    render(<MobileMenu />);
    await userEvent.click(screen.getByRole("button", { name: "Abrir menú" }));
    expect(await screen.findByText("Sesión iniciada como Ana (ana@correo.com).")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cerrar sesión" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Mis datos" })).toHaveAttribute("href", "/my-data");
  });
});
