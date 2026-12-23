// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach } from "vitest";
import { act, cleanup, screen, fireEvent, within } from "@testing-library/react";
import type { MappaLuoghi } from "@catasto/shared";
import type { QueryGroup } from "@catasto/shared";
import { encodeAst } from "../features/catasto/lib/query-share";
import { renderWithProviders } from "../test/render";
import { FilterProvider } from "../context/FilterContext";
import { TourProvider } from "../features/tour/TourProvider";

// Leaflet ha bisogno di un browser vero: qui basta sapere quali luoghi riceve.
const ricevuti = vi.hoisted(() => ({
  ids: [] as number[],
  centraSu: null as unknown,
  selezionato: null as number | null,
  firenze: null as null | { numero: string; scelto: number | null },
  inquadra: null as unknown,
  onDentro: (() => {}) as (dentro: boolean) => void,
  destro: (() => {}) as (id: number) => void,
}));
vi.mock("../features/mappa/MappaLeaflet", () => ({
  default: ({ luoghi, centraSu, selezionato, firenze, inquadra, onDentro, onVediFuochi }: { luoghi: { id: number }[]; onVediFuochi: (l: unknown) => void; centraSu?: unknown; selezionato: number | null } & Pick<typeof ricevuti, "firenze" | "inquadra" | "onDentro">) => {
    Object.assign(ricevuti, { firenze, inquadra, onDentro, destro: (id: number) => onVediFuochi(luoghi.find((l) => l.id === id)) });
    ricevuti.ids = luoghi.map((l) => l.id);
    ricevuti.centraSu = centraSu ?? null;
    ricevuti.selezionato = selezionato;
    return <div data-testid="mappa" />;
  },
}));

// L'URL della pagina si decide nel test.
const url = vi.hoisted(() => ({ search: "", hash: "" }));
vi.mock("react-router-dom", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-router-dom")>()),
  useNavigate: () => naviga,
  useLocation: () => ({ pathname: "/mappa", search: url.search, hash: url.hash, state: null, key: "k" }),
}));

const DATI: MappaLuoghi = {
  fuochi: 120,
  disponibile: true,
  non_localizzati: { fuochi: 20, luoghi: 2 },
  luoghi: [
    { id: 1, lat: 43.5, lng: 11.1, certezza: "sicura", nome: "Pop. S. Maria a Marcialla", piviere: "Piv. di San Piero in Bossolo", serie: "Contado Fiorentino", nome_moderno: "MARCIALLA", fuochi: 60, imponibile_medio: 120, quota_mestiere: 0.5, quota_migrazione: 0.1, ampiezza_media: 4.2, filtro: { serie: 2, piviere: 40, popolo: 512 } },
    { id: 2, lat: 43.6, lng: 11.2, certezza: "approssimata", nome: "Pop. S. Donato a Luciana", piviere: "Piv. di Campoli", serie: "Contado Fiorentino", nome_moderno: "LUCIANA", fuochi: 30, imponibile_medio: 80, quota_mestiere: 0.2, quota_migrazione: 0, ampiezza_media: 3.1 },
    { id: 3, lat: 43.7, lng: 11.3, certezza: "solo_piviere", nome: "Pop. S. Lucia a Nulla", piviere: "Piv. di Campoli", serie: "Contado Fiorentino", nome_moderno: null, fuochi: 10, imponibile_medio: null, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 2 },
  ],
};

const FIRENZE: MappaLuoghi = {
  ...DATI,
  fuochi: 131,
  non_localizzati: { fuochi: 31, luoghi: 5 },
  firenze: {
    fuochi: 11,
    senza_gonfalone: 1,
    luoghi: 3,
    gonfaloni: [
      { id: 14, fuochi: 8, per_serie: [5, 2, 1], imponibile_medio: 300, quota_mestiere: 0.25, quota_migrazione: 0, ampiezza_media: 3.5 },
      { id: 3, fuochi: 2, per_serie: [2, 0, 0], imponibile_medio: 90, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 4 },
    ],
  },
};

const risposta = vi.hoisted(() => ({ dati: null as unknown }));
vi.mock("../hooks/useMappaLuoghi", () => ({
  useMappaLuoghi: () => ({ dati: risposta.dati ?? DATI, loading: false, error: null, unavailable: false, retry: () => {} }),
}));

const naviga = vi.hoisted(() => vi.fn());
const filtriPassati = vi.hoisted(() => ({ ultimo: null as null | Record<string, string> }));

const { useFilters } = await import("../context/FilterContext");
/** Mostra al test i filtri con cui si aprirebbe la Consultazione. */
function Spia() {
  filtriPassati.ultimo = useFilters().filters;
  return null;
}

const { default: MappaPage } = await import("./MappaPage");

const renderPagina = () =>
  renderWithProviders(
    <FilterProvider>
      <TourProvider>
        <MappaPage />
        <Spia />
      </TourProvider>
    </FilterProvider>,
  );

describe("pagina della mappa", () => {
  beforeEach(() => {
    ricevuti.ids = [];
    ricevuti.centraSu = null;
    ricevuti.selezionato = null;
    ricevuti.inquadra = null;
    risposta.dati = null;
    url.search = "";
    url.hash = "";
  });

  it("mostra i luoghi, la quota in mappa e i non localizzati", () => {
    renderPagina();
    expect(ricevuti.ids).toEqual([1, 2, 3]);
    expect(screen.getByText("83% dei fuochi in mappa")).toBeTruthy();
    expect(screen.getByText(/Non in mappa: 20 fuochi in 2 luoghi/)).toBeTruthy();
  });

  it("elenca le certezze dalla più alla meno precisa e cita le fonti delle coordinate", () => {
    renderPagina();
    const nomi = screen.getAllByRole("checkbox").map((c) => c.closest("label")?.querySelector(".font-semibold")?.textContent);
    expect(nomi).toEqual(["Sicura", "Località", "Approssimata", "Solo piviere"]);
    expect(screen.getByText(/RETORE, Regione Toscana \(CC BY\)/)).toBeTruthy();
  });

  it("filtra per certezza e per numero minimo di fuochi", () => {
    renderPagina();
    fireEvent.click(screen.getByLabelText(/Approssimata/));
    expect(ricevuti.ids).toEqual([1, 3]);
    fireEvent.change(screen.getByLabelText("Fuochi minimi per luogo"), { target: { value: "20" } });
    expect(ricevuti.ids).toEqual([1]);
  });

  it("dall'elenco si sceglie un luogo e se ne vedono i dati", () => {
    renderPagina();
    fireEvent.click(screen.getByRole("button", { name: /Pop. S. Maria a Marcialla/ }));
    expect(screen.getByText("MARCIALLA")).toBeTruthy();
    expect(screen.getByText("50%")).toBeTruthy();
  });

  it("senza filtri non mostra il riquadro dei filtri attivi", () => {
    renderPagina();
    expect(screen.queryByText("Ricerca avanzata attiva")).toBeNull();
    expect(screen.queryByText("Mostra tutti i fuochi")).toBeNull();
  });

  it("con una ricerca avanzata mostra il riquadro e il link per toglierla", () => {
    const ast: QueryGroup = {
      kind: "group",
      op: "AND",
      children: [{ kind: "condition", field: "nome", operator: "contains", value: "Rossi" }],
    };
    url.hash = `#q=${encodeAst(ast)}`;
    renderPagina();
    expect(screen.getByText("Ricerca avanzata attiva")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Mostra tutti i fuochi" }).getAttribute("href")).toBe("/mappa");
  });

  it("con ?luogo= apre la scheda e centra la mappa sul luogo", () => {
    url.search = "?luogo=2";
    renderPagina();
    expect(ricevuti.selezionato).toBe(2);
    expect(ricevuti.centraSu).toEqual({ lat: 43.6, lng: 11.2 });
    expect(screen.getByText("LUCIANA")).toBeTruthy();
    expect(screen.queryByText("Il luogo richiesto non è localizzato sulla mappa")).toBeNull();
  });

  it("con ?luogo= lascia all'utente la scelta di un altro luogo", () => {
    url.search = "?luogo=2";
    renderPagina();
    fireEvent.click(screen.getByRole("button", { name: /Pop. S. Maria a Marcialla/ }));
    expect(ricevuti.selezionato).toBe(1);
  });

  it("con ?luogo= di un luogo non in mappa mostra una nota", () => {
    url.search = "?luogo=999";
    renderPagina();
    expect(screen.getByText("Il luogo richiesto non è localizzato sulla mappa")).toBeTruthy();
    expect(ricevuti.selezionato).toBeNull();
  });

  it("dalla scheda si apre la segnalazione di una localizzazione errata", () => {
    renderPagina();
    expect(screen.queryByRole("button", { name: "Segnala una localizzazione errata" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Pop. S. Maria a Marcialla/ }));
    fireEvent.click(screen.getByRole("button", { name: "Segnala una localizzazione errata" }));
    expect(screen.getByRole("dialog", { name: "Segnala una localizzazione errata" })).toBeTruthy();
    expect(screen.getByText("43.5000, 11.1000")).toBeTruthy();
  });
});

describe("i fuochi di un luogo", () => {
  beforeEach(() => {
    risposta.dati = null;
    naviga.mockClear();
    url.search = "?mestiere=5";
    url.hash = "";
  });

  const attesi = () => {
    expect(filtriPassati.ultimo).toMatchObject({ filterMestiere: "5", filterSerie: "2", filterPiviere: "40", filterPopolo: "512" });
    // L'URL di ritorno riapre la scheda del luogo, poi si va alla Consultazione.
    expect(naviga.mock.calls).toEqual([[{ search: "?mestiere=5&luogo=1", hash: "" }, { replace: true }], ["/"]]);
  };

  it("il clic destro apre la ricerca su quel luogo e conserva i filtri attivi", () => {
    renderPagina();
    act(() => ricevuti.destro(1));
    attesi();
  });

  it("il pulsante della scheda fa lo stesso, e manca se nessun filtro isola il luogo", () => {
    renderPagina();
    fireEvent.click(screen.getByRole("button", { name: /Pop. S. Donato a Luciana/ }));
    expect(screen.queryByRole("button", { name: /Vedi i fuochi/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Pop. S. Maria a Marcialla/ }));
    fireEvent.click(screen.getByRole("button", { name: "Vedi i fuochi (60)" }));
    attesi();
  });
});

describe("Firenze per gonfalone", () => {
  beforeEach(() => {
    risposta.dati = FIRENZE;
    ricevuti.inquadra = null;
    url.search = "";
    url.hash = "";
  });

  it("la città conta come in mappa e non fra i luoghi non localizzati", () => {
    renderPagina();
    expect(ricevuti.firenze?.numero).toBe("11");
    expect(screen.getByText("85% dei fuochi in mappa")).toBeTruthy();
    expect(screen.getByText("Non in mappa: 20 fuochi in 2 luoghi non localizzati.")).toBeTruthy();
  });

  it("dall'elenco dei luoghi si inquadra la città", () => {
    renderPagina();
    fireEvent.click(screen.getByRole("button", { name: /Città di Firenze/ }));
    expect(ricevuti.inquadra).toEqual({ cosa: "firenze" });
  });

  it("da vicino il pannello elenca tutti e 16 i gonfaloni, anche senza fuochi", () => {
    renderPagina();
    act(() => ricevuti.onDentro(true));
    const elenco = screen.getByRole("navigation", { name: "Gonfaloni per quartiere" });
    expect(within(elenco).getAllByRole("button")).toHaveLength(16);
    expect(within(elenco).getByRole("button", { name: /^Vaio\s*0$/ })).toBeTruthy();
    expect(screen.getByText(/1 fuoco è contato nella città/)).toBeTruthy();
    expect(screen.queryByText("Solo piviere")).toBeNull();
  });

  it("?gonfalone= apre la scheda, con la quota calcolata sulla città", () => {
    url.search = "?gonfalone=14";
    renderPagina();
    expect(ricevuti.inquadra).toEqual({ cosa: "firenze" });
    expect(ricevuti.firenze?.scelto).toBe(14);
    act(() => ricevuti.onDentro(true));
    expect(screen.getByText("Quartiere di San Giovanni")).toBeTruthy();
    expect(screen.getByText(/72,7% della città \(1º su 16\)/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Vedi i fuochi (8)" })).toBeTruthy();
  });

  it("il luogo di una serie apre il suo gonfalone; se la città manca resta l'avviso", () => {
    url.search = "?luogo=1051";
    renderPagina();
    expect(ricevuti.firenze?.scelto).toBe(14);
    cleanup();
    risposta.dati = null;
    renderPagina();
    expect(ricevuti.firenze).toBeNull();
    expect(screen.getByText(/non è localizzato sulla mappa/, { selector: "[role=status]" })).toBeTruthy();
  });
});
