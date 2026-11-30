import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock } from "@/test/next-navigation";

import { eraseData, opposeStatisticalUse } from "./actions";
import { MyDataView } from "./MyDataView";

vi.mock("next/navigation", () => navigationMock);
vi.mock("./actions", () => ({ eraseData: vi.fn(), opposeStatisticalUse: vi.fn() }));
vi.mock("@/features/access/actions", () => ({ signOut: vi.fn() }));

describe("MyDataView", () => {
  beforeEach(() => {
    vi.mocked(eraseData).mockReset();
    vi.mocked(opposeStatisticalUse).mockReset().mockResolvedValue({ ok: true });
  });

  afterEach(() => vi.unstubAllGlobals());

  it("offers the three rights to a participant without an account", () => {
    render(<MyDataView owner="participant" opposed={false} contact="privacidad@example.test" />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("region", { name: "Descargar mis datos" })).toBeInTheDocument();
    expect(desktop.getByRole("region", { name: "Uso estadístico" })).toBeInTheDocument();
    expect(desktop.getByRole("region", { name: "Borrar mis datos" })).toBeInTheDocument();
    expect(desktop.queryByText(/Con cuenta, la descarga y el borrado/)).not.toBeInTheDocument();
  });

  it("with an account offers only the opposition and names the controller's contact", () => {
    render(<MyDataView owner="account" opposed={null} contact="privacidad@example.test" />);
    const mobile = layout("mobile");
    expect(mobile.getByText(/Con cuenta, la descarga y el borrado/)).toHaveTextContent("privacidad@example.test");
    expect(mobile.queryByRole("region", { name: "Descargar mis datos" })).not.toBeInTheDocument();
    expect(mobile.queryByRole("region", { name: "Borrar mis datos" })).not.toBeInTheDocument();
    expect(mobile.getByRole("button", { name: "Oponerme al uso estadístico" })).toBeInTheDocument();
  });

  it("says when the participant already opposed the statistics", () => {
    render(<MyDataView owner="participant" opposed contact={null} />);
    expect(layout("desktop").getByText(/Te opusiste al uso estadístico/)).toBeInTheDocument();
    expect(layout("desktop").queryByRole("button", { name: "Oponerme al uso estadístico" })).not.toBeInTheDocument();
  });

  it("asks for confirmation before opposing", async () => {
    render(<MyDataView owner="participant" opposed={false} contact={null} />);
    await userEvent.click(layout("mobile").getByRole("button", { name: "Oponerme al uso estadístico" }));
    const dialog = screen.getByRole("dialog", { name: "¿Oponerte al uso estadístico?" });
    expect(dialog).toHaveTextContent("no se puede deshacer");
    await userEvent.click(within(dialog).getByRole("button", { name: "Sí, oponerme" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(opposeStatisticalUse).toHaveBeenCalled();
    expect(layout("mobile").getByText(/Te opusiste al uso estadístico/)).toBeInTheDocument();
  });

  it("erases only after a clear confirmation, and shows the error of the backend", async () => {
    vi.mocked(eraseData).mockResolvedValue({ ok: false, error: "unavailable" });
    render(<MyDataView owner="participant" opposed={false} contact={null} />);
    await userEvent.click(layout("mobile").getByRole("button", { name: "Borrar mis datos" }));
    const dialog = screen.getByRole("dialog", { name: "¿Borrar todos tus datos?" });
    expect(dialog).toHaveTextContent("Esta acción no se puede deshacer.");
    expect(eraseData).not.toHaveBeenCalled();
    await userEvent.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    expect(eraseData).not.toHaveBeenCalled();

    await userEvent.click(layout("mobile").getByRole("button", { name: "Borrar mis datos" }));
    await userEvent.click(screen.getByRole("button", { name: "Borrar definitivamente" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("No pudimos conectar con el servidor.");
    expect(eraseData).toHaveBeenCalledTimes(1);
  });

  it("downloads the file through the BFF and reports a failure", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 502 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<MyDataView owner="participant" opposed={false} contact={null} />);
    await userEvent.click(layout("mobile").getByRole("button", { name: "Descargar mis datos" }));
    expect(fetchMock).toHaveBeenCalledWith("/api/my-data", expect.objectContaining({ cache: "no-store" }));
    expect(await layout("mobile").findByRole("alert")).toHaveTextContent("No pudimos conectar con el servidor.");
  });
});
