import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { SessionDetailResponse } from "@/lib/server/contracts";
import { layout } from "@/test/layout";
import { navigationMock } from "@/test/next-navigation";

import { confirmDecision, continueCase } from "./actions";
import { CaseStepView } from "./CaseStepView";
import { caseNodeOf, dilemmaOf, supportOf } from "./dilemma";
import { JourneyView, journeyBeforeSummary, journeyFromSummary } from "./JourneyView";
import { OutcomeView, outcomeOf } from "./OutcomeView";
import { SimulatorView } from "./SimulatorView";

vi.mock("next/navigation", () => navigationMock);
vi.mock("./actions", () => ({ confirmDecision: vi.fn(), continueCase: vi.fn(), startCase: vi.fn() }));

const SESSION = "00000000-0000-4000-8000-000000000001";

function detail(overrides: Partial<SessionDetailResponse> = {}): SessionDetailResponse {
  return {
    id: SESSION,
    scenario: { key: "DEMO", title: "Becas", version_number: 1, introduction: "Introducción del escenario." },
    started_at: "2026-11-29T12:00:00Z",
    is_first_session: true,
    state: "in_scenario",
    phases: [],
    current_node: { key: "D1", type: "decision", title: "Qué datos pedir", body: "El instituto propone pedir muchos datos." },
    options: [
      { key: "o_min", label: "Pedir solo lo necesario" },
      { key: "o_all", label: "Pedir todo" },
    ],
    reasons: [
      { key: "r_harm", label: "Menos datos, menos daño." },
      { key: "r_any", label: "Aceptarán cualquier cosa." },
    ],
    events: [],
    ...overrides,
  };
}

describe("case views with the backend", () => {
  const originalMatchMedia = window.matchMedia;
  // Overlays render once, for the layout on screen: these tests use the desktop one.
  beforeAll(() => {
    window.matchMedia = ((query: string) => ({
      matches: true,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
  });
  afterAll(() => {
    window.matchMedia = originalMatchMedia;
  });
  beforeEach(() => {
    vi.mocked(confirmDecision).mockReset();
    vi.mocked(continueCase).mockReset();
  });

  function renderSimulator(source = detail()) {
    const dilemma = dilemmaOf(source);
    render(
      <SimulatorView
        dilemma={dilemma}
        live={{ sessionId: SESSION, nodeKey: source.current_node.key }}
        support={supportOf(dilemma, source.events)}
      />,
    );
    return layout("desktop");
  }

  it("shows the decision node of the backend with lettered options", () => {
    const desktop = renderSimulator();
    expect(desktop.getByRole("heading", { name: "Qué datos pedir" })).toBeInTheDocument();
    expect(desktop.getByText("DECISIÓN · QUÉ DATOS PEDIR")).toBeInTheDocument();
    expect(desktop.getAllByRole("radio")).toHaveLength(2);
    expect(layout("mobile").getByText("Introducción del escenario.")).toBeInTheDocument();
  });

  it("asks for at least one reason before confirming, and sends the decision with them", async () => {
    const desktop = renderSimulator();
    await userEvent.click(desktop.getByRole("radio", { name: /Pedir solo lo necesario/ }));
    expect(desktop.getByRole("button", { name: "Elige al menos una razón" })).toBeDisabled();
    await userEvent.click(desktop.getByRole("checkbox", { name: "Menos datos, menos daño." }));
    await userEvent.click(desktop.getByRole("button", { name: "Confirmar decisión" }));
    const dialog = screen.getByRole("dialog", { name: "Confirma tu decisión" });
    expect(dialog).toHaveTextContent("Menos datos, menos daño.");
    await userEvent.click(within(dialog).getByRole("button", { name: "Confirmar y continuar" }));
    expect(confirmDecision).toHaveBeenCalledWith({
      sessionId: SESSION,
      nodeKey: "D1",
      optionKey: "o_min",
      reasonKeys: ["r_harm"],
    });
  });

  it("confirms a decision that asks for no reasons", async () => {
    const desktop = renderSimulator(detail({ reasons: [] }));
    expect(desktop.queryByRole("checkbox")).not.toBeInTheDocument();
    await userEvent.click(desktop.getByRole("radio", { name: /Pedir todo/ }));
    await userEvent.click(desktop.getByRole("button", { name: "Confirmar decisión" }));
    await userEvent.click(screen.getByRole("button", { name: "Confirmar y continuar" }));
    expect(confirmDecision).toHaveBeenCalledWith(expect.objectContaining({ optionKey: "o_all", reasonKeys: [] }));
  });

  it("shows why the backend refused a decision", async () => {
    vi.mocked(confirmDecision).mockResolvedValue({ formError: "Revisa tu elección." });
    const desktop = renderSimulator(detail({ reasons: [] }));
    await userEvent.click(desktop.getByRole("radio", { name: /Pedir todo/ }));
    await userEvent.click(desktop.getByRole("button", { name: "Confirmar decisión" }));
    await userEvent.click(screen.getByRole("button", { name: "Confirmar y continuar" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Revisa tu elección.");
  });

  it("supports the decision with its situation and what happened so far", async () => {
    const desktop = renderSimulator(detail({ events: [{ title: "Aviso de seguridad", body: "…" }] }));
    await userEvent.click(desktop.getByRole("button", { name: "Información de apoyo" }));
    const panel = screen.getByRole("dialog", { name: "Información de apoyo" });
    expect(panel).toHaveTextContent("El instituto propone pedir muchos datos.");
    expect(panel).toHaveTextContent("Aviso de seguridad");
  });

  it("shows an event and continues from it", async () => {
    const node = caseNodeOf(detail({ current_node: { key: "EV", type: "event", title: "Aviso de seguridad", body: "Datos expuestos." } }));
    render(<CaseStepView node={node} />);
    const desktop = layout("desktop");
    expect(desktop.getByText("ALGO OCURRIÓ EN EL CASO")).toBeInTheDocument();
    expect(desktop.getByRole("heading", { name: "Aviso de seguridad" })).toBeInTheDocument();
    await userEvent.click(desktop.getByRole("button", { name: "Continuar" }));
    expect(continueCase).toHaveBeenCalledWith({ sessionId: SESSION, nodeKey: "EV" });
  });

  it("shows the outcome the backend reached and its events", () => {
    render(<OutcomeView outcome={outcomeOf({ title: "Una plataforma confiable", body: "Todo salió bien." }, [{ title: "Aviso de seguridad", body: "Datos expuestos." }])} />);
    const desktop = layout("desktop");
    expect(desktop.getByRole("heading", { name: "Una plataforma confiable" })).toBeInTheDocument();
    expect(desktop.getByText("Aviso de seguridad")).toBeInTheDocument();
  });

  it("says when no events happened", () => {
    render(<OutcomeView outcome={outcomeOf({ title: "Desenlace", body: "…" }, [])} />);
    expect(layout("desktop").getByText(/no ocurrieron sucesos adicionales/)).toBeInTheDocument();
  });

  it("lists what happened before the evaluations, and the decisions with feedback after them", () => {
    const { unmount } = render(
      <JourneyView journey={journeyBeforeSummary([{ title: "Aviso de seguridad", body: "Datos expuestos." }], { title: "Una plataforma frágil" })} />,
    );
    expect(layout("desktop").getByText("Una plataforma frágil")).toBeInTheDocument();
    expect(layout("desktop").getByRole("link", { name: "Continuar al postest" })).toBeInTheDocument();
    unmount();

    render(
      <JourneyView
        journey={journeyFromSummary({
          decisions: [
            {
              node_key: "D1",
              title: "Qué datos pedir",
              option_key: "o_min",
              option_label: "Pedir solo lo necesario",
              reasons: [{ key: "r_harm", label: "Menos datos, menos daño." }],
              feedback: [{ category: "legal", scope: "decision", body: "La ley pide minimizar." }],
              references: [
                {
                  category: "legal",
                  title: "Ley Federal de Protección de Datos Personales",
                  source: "DOF",
                  url: "https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf",
                  section: "Art. 13",
                  version_label: null,
                  is_law: true,
                  jurisdiction: "México",
                  scope_note: "Aplica solo en México",
                  valid_from: "2025-03-21",
                },
              ],
            },
          ],
          consequences: [
            {
              kind: "event",
              relation_type: "risk",
              node_key: "EV_LEAK",
              title: "Filtración de datos",
              explanation: "Guardar más datos aumenta el daño posible.",
              causes: [{ node_key: "D1", title: "Qué datos pedir" }],
            },
          ],
        })}
      />,
    );
    const desktop = layout("desktop");
    expect(desktop.getByText("Elegiste: Pedir solo lo necesario")).toBeInTheDocument();
    expect(desktop.getByText("Tu razón: Menos datos, menos daño.")).toBeInTheDocument();
    expect(desktop.getByText("Legal · Sobre esta decisión:")).toBeInTheDocument();
    expect(desktop.getByText("La ley pide minimizar.")).toBeInTheDocument();
    expect(desktop.getByRole("link", { name: /Ley Federal de Protección de Datos Personales/ })).toHaveAttribute(
      "target",
      "_blank",
    );
    expect(desktop.getByText("DOF · Sección: Art. 13 · Vigente desde el 21 de marzo de 2025")).toBeInTheDocument();
    expect(desktop.getByText("Aplica solo en México")).toBeInTheDocument();
    expect(desktop.getByText("Riesgo")).toBeInTheDocument();
    expect(desktop.getByText("Más probable por: Qué datos pedir")).toBeInTheDocument();
    expect(desktop.getByRole("link", { name: "Ver mi resumen" })).toHaveAttribute("href", "/summary");
  });
});
