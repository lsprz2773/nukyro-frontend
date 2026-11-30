import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { layout } from "@/test/layout";
import { navigationMock } from "@/test/next-navigation";

import { startCase } from "./actions";
import { CaseIntroView } from "./CaseIntroView";

vi.mock("next/navigation", () => navigationMock);
vi.mock("./actions", () => ({ startCase: vi.fn() }));

const SESSION = "00000000-0000-4000-8000-000000000001";

describe("CaseIntroView with the backend", () => {
  beforeEach(() => vi.mocked(startCase).mockReset());

  it("shows the scenario's introduction and starts the case from its intro node", async () => {
    render(<CaseIntroView intro={{ sessionId: SESSION, context: "Contexto del backend.", introNodeKey: "intro" }} />);
    const desktop = layout("desktop");
    expect(desktop.getByText("Contexto del backend.")).toBeInTheDocument();
    expect(layout("mobile").getByText("Contexto del backend.")).toBeInTheDocument();
    await userEvent.click(desktop.getByRole("button", { name: "Comenzar caso" }));
    expect(startCase).toHaveBeenCalledWith({ sessionId: SESSION, nodeKey: "intro" });
  });

  it("reports why the case cannot start", async () => {
    vi.mocked(startCase).mockResolvedValue({ formError: "Primero envía la evaluación inicial." });
    render(<CaseIntroView intro={{ sessionId: SESSION, context: "Contexto.", introNodeKey: "intro" }} />);
    const desktop = layout("desktop");
    await userEvent.click(desktop.getByRole("button", { name: "Comenzar caso" }));
    expect(await desktop.findByRole("alert")).toHaveTextContent("Primero envía la evaluación inicial.");
  });

  it("links to the simulator once the case started", () => {
    render(<CaseIntroView intro={{ sessionId: SESSION, context: "Contexto.", introNodeKey: null }} />);
    expect(layout("desktop").getByRole("link", { name: "Comenzar caso" })).toHaveAttribute("href", "/case/simulator");
  });
});
