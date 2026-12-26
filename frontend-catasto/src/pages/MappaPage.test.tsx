// @vitest-environment jsdom
import { describe, expect, it, vi, beforeEach } from "vitest";
import { act, cleanup, screen, fireEvent, waitFor, within } from "@testing-library/react";
import type { MappaLuoghi } from "@catasto/shared";
import type { QueryGroup } from "@catasto/shared";
import { encodeAst } from "../features/catasto/lib/query-share";
import { renderWithProviders } from "../test/render";
import { FilterProvider } from "../context/FilterContext";
import { TourProvider } from "../features/tour/TourProvider";

// Leaflet ha bisogno di un browser vero: qui basta sapere quali luoghi riceve.
const ricevuti = vi.hoisted(() => ({
  ids: [] as number[],
  conteggi: [] as string[],
  centraSu: null as unknown,
  selezionato: null as number | null,
  firenze: null as null | { numero: string; scelto: number | null },
  inquadra: null as unknown,
  pisa: null as null | { numero: string; scelto: number | null; zone: { nome: string; fuochi: number }[]; onMenu: (id: number, punto: { x: number; y: number }) => void },
  volterra: null as null | { numero: string; scelto: number | null; zone: { nome: string; fuochi: number }[]; onMenu: (id: number, punto: { x: number; y: number }) => void },
  sanMiniato: null as null | { numero: string; scelto: number | null; zone: { id: number; nome: string; fuochi: number; senzaDati?: string }[]; onScegli: (id: number) => void },
  prato: null as null | { numero: string; scelto: number | null; zone: { nome: string; fuochi: number }[] },
  pistoia: null as null | { numero: string; scelto: number | null; approssimati?: unknown[]; zone: { nome: string; fuochi: number }[] },
  onDentro: (() => {}) as (dentro: "firenze" | "pisa" | "pistoia" | "volterra" | "sanMiniato" | "prato" | null) => void,
  destro: (() => {}) as (id: number) => void,
}));
vi.mock("../features/mappa/MappaLeaflet", () => ({
  default: ({ luoghi, conteggio, centraSu, selezionato, citta, inquadra, onDentro, onMenu }: { luoghi: { id: number }[]; conteggio: (l: unknown) => string; onMenu: (l: unknown, punto: { x: number; y: number }) => void; centraSu?: unknown; selezionato: number | null; citta: { citta: string }[] } & Pick<typeof ricevuti, "inquadra" | "onDentro">) => {
    const vista = (nome: string) => citta.find((c) => c.citta === nome) ?? null;
    Object.assign(ricevuti, { firenze: vista("firenze"), pisa: vista("pisa"), pistoia: vista("pistoia"), volterra: vista("volterra"), sanMiniato: vista("sanMiniato"), prato: vista("prato"), inquadra, onDentro, destro: (id: number) => onMenu(luoghi.find((l) => l.id === id), { x: 100, y: 50 }) });
    ricevuti.ids = luoghi.map((l) => l.id);
    ricevuti.conteggi = luoghi.map(conteggio);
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
  bocche: 445,
  disponibile: true,
  non_localizzati: { fuochi: 20, bocche: 80, luoghi: 2 },
  luoghi: [
    { id: 1, lat: 43.5, lng: 11.1, certezza: "sicura", nome: "Pop. S. Maria a Marcialla", piviere: "Piv. di San Piero in Bossolo", serie: "Contado Fiorentino", nome_moderno: "MARCIALLA", fuochi: 60, bocche: 252, imponibile_medio: 120, quota_mestiere: 0.5, quota_migrazione: 0.1, ampiezza_media: 4.2, filtro: { serie: 2, piviere: 40, popolo: 512 } },
    { id: 2, lat: 43.6, lng: 11.2, certezza: "approssimata", nome: "Pop. S. Donato a Luciana", piviere: "Piv. di Campoli", serie: "Contado Fiorentino", nome_moderno: "LUCIANA", fuochi: 30, bocche: 93, imponibile_medio: 80, quota_mestiere: 0.2, quota_migrazione: 0, ampiezza_media: 3.1 },
    { id: 3, lat: 43.7, lng: 11.3, certezza: "solo_piviere", nome: "Pop. S. Lucia a Nulla", piviere: "Piv. di Campoli", serie: "Contado Fiorentino", nome_moderno: null, fuochi: 10, bocche: 20, imponibile_medio: null, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 2 },
  ],
};

const FIRENZE: MappaLuoghi = {
  ...DATI,
  fuochi: 131,
  bocche: 485,
  non_localizzati: { fuochi: 31, bocche: 120, luoghi: 5 },
  firenze: {
    fuochi: 11,
    bocche: 40,
    senza_gonfalone: 1,
    luoghi: 3,
    gonfaloni: [
      { id: 14, fuochi: 8, bocche: 28, per_serie: [5, 2, 1], bocche_per_serie: [17, 8, 3], imponibile_medio: 300, quota_mestiere: 0.25, quota_migrazione: 0, ampiezza_media: 3.5 },
      { id: 3, fuochi: 2, bocche: 8, per_serie: [2, 0, 0], bocche_per_serie: [8, 0, 0], imponibile_medio: 90, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 4 },
    ],
  },
};

const risposta = vi.hoisted(() => ({ dati: null as unknown }));
vi.mock("../hooks/useMappaLuoghi", () => ({
  useMappaLuoghi: () => ({ dati: risposta.dati ?? DATI, loading: false, error: null, unavailable: false, retry: () => {} }),
}));

const fetchFuochi = vi.hoisted(() => vi.fn());
vi.mock("../api/catastoService", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../api/catastoService")>()),
  fetchFuochi,
  fetchParentiData: async () => [{ eta: 40, parentela_desc: "Moglie", sesso: "F", stato_civile: "sposata", particolarita: "" }],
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

describe("fuochi o bocche", () => {
  const leva = () => screen.getByRole<HTMLInputElement>("switch", { name: "Conta le bocche invece dei fuochi" });
  const conta = (misura: "Fuochi" | "Bocche") => {
    fireEvent.click(leva());
    expect(leva().checked).toBe(misura === "Bocche");
  };

  beforeEach(() => {
    risposta.dati = null;
    url.search = "";
    url.hash = "";
  });

  it("si apre sui fuochi e lo switch passa alle bocche cerchi, totali ed elenco", () => {
    // Pochi fuochi ma famiglie grandi: con le bocche passa in testa.
    risposta.dati = { ...DATI, luoghi: DATI.luoghi.map((l) => (l.id === 2 ? { ...l, bocche: 270 } : l)) };
    renderPagina();
    expect(ricevuti.ids).toEqual([1, 2, 3]);
    expect(ricevuti.conteggi[0]).toBe("60 fuochi");
    expect(leva().checked).toBe(false);
    conta("Bocche");
    expect(ricevuti.ids).toEqual([2, 1, 3]);
    expect(ricevuti.conteggi).toEqual(["270 bocche", "252 bocche", "20 bocche"]);
    expect(screen.getByText("82% delle bocche in mappa")).toBeTruthy();
    expect(screen.getByText(/Non in mappa: 80 bocche in 2 luoghi/)).toBeTruthy();
    const elenco = screen.getByRole("navigation", { name: "Luoghi con più bocche" });
    expect(within(elenco).getAllByRole("button")[0].textContent).toBe("Pop. S. Donato a Luciana270");
    conta("Fuochi");
    expect(ricevuti.ids).toEqual([1, 2, 3]);
  });

  it("la soglia e «Mostra i fuochi» restano in fuochi", () => {
    renderPagina();
    conta("Bocche");
    fireEvent.change(screen.getByLabelText("Fuochi minimi per luogo"), { target: { value: "20" } });
    expect(ricevuti.ids).toEqual([1, 2]);
    fireEvent.click(screen.getByRole("button", { name: /Pop. S. Maria a Marcialla/ }));
    expect(screen.getByRole("button", { name: "Mostra i fuochi (60)" })).toBeTruthy();
  });

  it("in città valgono per il simbolo, la scheda, le tre serie e i quartieri", () => {
    risposta.dati = FIRENZE;
    url.search = "?gonfalone=14";
    renderPagina();
    conta("Bocche");
    expect(ricevuti.firenze?.numero).toBe("40");
    act(() => ricevuti.onDentro("firenze"));
    expect(screen.getByText("40 bocche, 4 quartieri, 16 gonfaloni")).toBeTruthy();
    expect(screen.getByText(/bocche, 70% della città \(1º su 16\)/)).toBeTruthy();
    expect(screen.getByText("17")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Mostra i fuochi (8)" })).toBeTruthy();
  });

  it("se il server non dà le bocche lo switch non c'è", () => {
    risposta.dati = { ...DATI, bocche: undefined };
    renderPagina();
    expect(screen.queryByRole("switch")).toBeNull();
    expect(screen.getByText("83% dei fuochi in mappa")).toBeTruthy();
  });
});

describe("i fuochi di un luogo", () => {
  beforeEach(() => {
    risposta.dati = null;
    naviga.mockClear();
    url.search = "?mestiere=5";
    url.hash = "";
    fetchFuochi.mockReset();
    fetchFuochi.mockImplementation(async (_s: unknown, _v: string, page: number, limit: number) => ({
      data: Array.from({ length: limit }, (_, i) => ({ id: page * 100 + i, nome: `Fuoco ${page}-${i}`, mestiere: i ? "" : "Mugnaio", imponibile: 1200 })),
      pagination: { total: 60, page, limit, totalPages: 3 },
    }));
  });

  const filtriAttesi = { filterMestiere: "5", filterSerie: "2", filterPiviere: "40", filterPopolo: "512" };
  const ultimaRicerca = () => fetchFuochi.mock.lastCall?.[0];

  it("il clic destro apre un menu e non lascia la mappa", () => {
    renderPagina();
    act(() => ricevuti.destro(1));
    const menu = screen.getByRole("menu", { name: "Azioni per Pop. S. Maria a Marcialla" });
    const [mostra, apri] = within(menu).getAllByRole("menuitem");
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(document.activeElement).toBe(mostra);
    fireEvent.keyDown(mostra, { key: "ArrowDown" });
    expect(document.activeElement).toBe(apri);
    fireEvent.keyDown(apri, { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
    act(() => ricevuti.destro(1));
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(naviga).not.toHaveBeenCalled();
    expect(fetchFuochi).not.toHaveBeenCalled();
  });

  it("dal menu si apre la Consultazione, con i filtri attivi e il ritorno alla scheda", () => {
    renderPagina();
    act(() => ricevuti.destro(1));
    fireEvent.click(screen.getByRole("menuitem", { name: "Apri nella Consultazione" }));
    expect(filtriPassati.ultimo).toMatchObject(filtriAttesi);
    expect(naviga.mock.calls).toEqual([[{ search: "?mestiere=5&luogo=1", hash: "" }, { replace: true }], ["/"]]);
  });

  it("«Mostra i fuochi qui» elenca le famiglie nel pannello, venti alla volta", async () => {
    renderPagina();
    act(() => ricevuti.destro(1));
    fireEvent.click(screen.getByRole("menuitem", { name: "Mostra i fuochi qui" }));
    expect(ricevuti.selezionato).toBe(1);
    await screen.findByText("Fuoco 1-0");
    expect(ultimaRicerca()).toMatchObject({ ...filtriAttesi, sortBy: "nome", advancedMode: false });
    expect(screen.getAllByRole("button", { name: /^Fuoco/ })).toHaveLength(20);
    fireEvent.click(screen.getByRole("button", { name: "Mostra altri 20" }));
    await screen.findByText("Fuoco 2-0");
    expect(screen.getAllByRole("button", { name: /^Fuoco/ })).toHaveLength(40);
    expect(naviga).not.toHaveBeenCalled();
  });

  it("si cerca un nome, si apre la scheda di una famiglia e si torna al luogo", async () => {
    renderPagina();
    fireEvent.click(screen.getByRole("button", { name: /Pop. S. Maria a Marcialla/ }));
    fireEvent.click(screen.getByRole("button", { name: "Mostra i fuochi (60)" }));
    fireEvent.click(await screen.findByRole("button", { name: /^Fuoco 1-0/ }));
    expect(await screen.findByText("Moglie")).toBeTruthy();
    expect(screen.getByText("Dettagli economici, in fiorini")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Cerca un nome"), { target: { value: "Piero" } });
    await waitFor(() => expect(ultimaRicerca()).toMatchObject({ ...filtriAttesi, searchPersona: "Piero" }));
    fireEvent.click(screen.getByRole("button", { name: "Torna alla scheda" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Mostra i fuochi (60)" }));
  });

  it("se nessun filtro isola il luogo resta solo la scheda", () => {
    renderPagina();
    act(() => ricevuti.destro(2));
    expect(screen.queryByRole("menuitem", { name: "Mostra i fuochi qui" })).toBeNull();
    fireEvent.click(screen.getByRole("menuitem", { name: "Apri la scheda del luogo" }));
    expect(ricevuti.selezionato).toBe(2);
    expect(screen.queryByRole("button", { name: /Mostra i fuochi/ })).toBeNull();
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
    act(() => ricevuti.onDentro("firenze"));
    const elenco = screen.getByRole("navigation", { name: "Gonfaloni per quartiere" });
    expect(within(elenco).getAllByRole("button")).toHaveLength(16);
    expect(within(elenco).getByRole("button", { name: /^Vaio\s*0$/ })).toBeTruthy();
    expect(screen.getByText(/1 fuoco è contato nella città/)).toBeTruthy();
    expect(screen.queryByText("Solo piviere")).toBeNull();
  });

  it("da vicino i popoli dentro le mura lasciano il posto ai gonfaloni, tranne quello aperto con ?luogo=", () => {
    const dentroLeMura = { ...DATI.luoghi[0], lat: 43.7705, lng: 11.2577 };
    risposta.dati = { ...FIRENZE, luoghi: [{ ...dentroLeMura, id: 71 }, { ...dentroLeMura, id: 72 }] };
    url.search = "?luogo=71";
    renderPagina();
    expect(ricevuti.ids).toEqual([71, 72]);
    act(() => ricevuti.onDentro("firenze"));
    expect(ricevuti.ids).toEqual([71]);
  });

  it("?gonfalone= apre la scheda, con la quota calcolata sulla città", () => {
    url.search = "?gonfalone=14";
    renderPagina();
    expect(ricevuti.inquadra).toEqual({ cosa: "firenze" });
    expect(ricevuti.firenze?.scelto).toBe(14);
    act(() => ricevuti.onDentro("firenze"));
    expect(screen.getByText("Quartiere di San Giovanni")).toBeTruthy();
    expect(screen.getByText(/72,7% della città \(1º su 16\)/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Mostra i fuochi (8)" })).toBeTruthy();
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

describe("Pisa per quartiere", () => {
  const cappella = (id: number, nome: string, fuochi: number, extra = {}): MappaLuoghi["luoghi"][number] => ({
    id, nome, fuochi, bocche: fuochi * 4, lat: 43.716667, lng: 10.4, certezza: "solo_piviere", piviere: null, serie: "Città di Pisa", nome_moderno: null,
    imponibile_medio: 100, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 4, filtro: { serie: 18, quartiere: 20, popolo: id }, ...extra,
  });
  const PISA: MappaLuoghi = {
    ...DATI,
    fuochi: 189,
    luoghi: [
      ...DATI.luoghi,
      cappella(1314, "Cap. di San Martino", 30),
      cappella(1360, "Cap. di Santa Cecilia", 20, { filtro: { serie: 18, quartiere: 22, popolo: 1 } }),
      cappella(1325, "Cap. di San Piero a Grado", 10),
      cappella(1368, "Cap. di San Iacopo in Orticaia", 5, { certezza: "sicura", lat: 43.7086, lng: 10.415 }),
      cappella(1755, "Cittadini salvatici", 3, { filtro: { serie: 18, quartiere: 35 } }),
      cappella(1751, "Città di Pisa", 1, { filtro: undefined }),
    ],
    pisa: {
      fuochi: 69,
      bocche: 276,
      fuori_mura: 15,
      bocche_fuori_mura: 60,
      senza_quartiere: 4,
      bocche_senza_quartiere: 16,
      quartieri: [
        { id: 20, fuochi: 30, bocche: 120, imponibile_medio: 100, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 4 },
        { id: 22, fuochi: 20, bocche: 80, imponibile_medio: 100, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 4 },
      ],
    },
  };
  const ultimaRicerca = () => fetchFuochi.mock.lastCall?.[0];

  beforeEach(() => {
    risposta.dati = PISA;
    ricevuti.inquadra = null;
    naviga.mockClear();
    url.search = "";
    url.hash = "";
    fetchFuochi.mockReset();
    fetchFuochi.mockResolvedValue({ data: [{ id: 1, nome: "Fuoco", mestiere: "", imponibile: 1 }], pagination: { total: 1, page: 1, limit: 20, totalPages: 1 } });
  });

  it("al posto delle cappelle c'è il simbolo, tranne quella fuori mura con una posizione sua", () => {
    renderPagina();
    expect(ricevuti.ids).toEqual([1, 2, 3, 1368]);
    expect(ricevuti.pisa?.numero).toBe("69");
    expect(ricevuti.pisa?.zone.map((z) => [z.nome, z.fuochi])).toEqual([["Kinzica", 30], ["Ponte", 0], ["Mezzo", 20], ["Fuori Porta", 0]]);
    fireEvent.click(screen.getByRole("button", { name: /Città di Pisa/ }));
    expect(ricevuti.inquadra).toEqual({ cosa: "pisa" });
  });

  it("le cappelle fuori dalle mura e i fuochi senza quartiere sono a parte", () => {
    url.search = "?pisa=20";
    renderPagina();
    expect(ricevuti.inquadra).toEqual({ cosa: "pisa" });
    act(() => ricevuti.onDentro("pisa"));
    expect(screen.getByText(/fuochi dentro le mura, 43,5% della città/)).toBeTruthy();
    const scheda = screen.getByRole("region", { name: "Quartiere scelto" });
    expect(within(scheda).getByRole("button", { name: /San Martino/ })).toBeTruthy();
    expect(within(scheda).queryByRole("button", { name: /San Piero a Grado/ })).toBeNull();
    const fuori = screen.getByRole("region", { name: "Fuori dalle mura" });
    expect(within(fuori).getAllByRole("button")).toHaveLength(2);
    const senza = screen.getByRole("region", { name: "Senza quartiere" });
    expect((within(senza).getByRole("button", { name: /Città di Pisa/ }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("i fuochi del quartiere comprendono quelli fuori mura, e il pulsante lo dice", async () => {
    url.search = "?pisa=20";
    renderPagina();
    act(() => ricevuti.onDentro("pisa"));
    expect(screen.getByText("Compresi i 10 delle sue cappelle fuori dalle mura.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Mostra i fuochi (40)" }));
    await screen.findByRole("button", { name: /^Fuoco/ });
    expect(ultimaRicerca()).toMatchObject({ filterSerie: "18", filterQuartiere: "20", filterPopolo: "" });
  });

  it("da una cappella si vedono i suoi fuochi e si torna sulla stessa cappella", async () => {
    url.search = "?pisa=20";
    renderPagina();
    act(() => ricevuti.onDentro("pisa"));
    fireEvent.click(screen.getByRole("button", { name: /San Martino/ }));
    await screen.findByRole("button", { name: /^Fuoco/ });
    expect(ultimaRicerca()).toMatchObject({ filterQuartiere: "20", filterPopolo: "1314" });
    fireEvent.click(screen.getByRole("button", { name: "Torna alla scheda" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /San Martino/ }));
  });

  it("?luogo= di una cappella apre il suo quartiere, senza l'avviso di luogo mancante", () => {
    url.search = "?luogo=1360";
    renderPagina();
    expect(ricevuti.inquadra).toEqual({ cosa: "pisa" });
    expect(ricevuti.pisa?.scelto).toBe(22);
    expect(screen.queryByText("Il luogo richiesto non è localizzato sulla mappa")).toBeNull();
    act(() => ricevuti.onDentro("pisa"));
    expect(screen.getByRole("button", { name: /Santa Cecilia/ }).getAttribute("aria-current")).toBe("true");
  });

  it("dal menu di una zona la Consultazione riceve serie e quartiere", () => {
    renderPagina();
    act(() => ricevuti.pisa!.onMenu(22, { x: 1, y: 1 }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Apri nella Consultazione" }));
    expect(filtriPassati.ultimo).toMatchObject({ filterSerie: "18", filterQuartiere: "22" });
    expect(naviga.mock.calls).toEqual([[{ search: "?pisa=22", hash: "" }, { replace: true }], ["/"]]);
  });

  it("se il server non dà Pisa per quartiere le cappelle restano cerchi", () => {
    risposta.dati = { ...PISA, pisa: undefined };
    renderPagina();
    expect(ricevuti.pisa).toBeNull();
    expect(ricevuti.ids).toHaveLength(9);
  });
});

describe("Pistoia per quartiere", () => {
  const cappella = (id: number, nome: string, fuochi: number, quartiere: number): MappaLuoghi["luoghi"][number] => ({
    id, nome, fuochi, bocche: fuochi * 4, lat: 43.933333, lng: 10.9, certezza: "solo_piviere", piviere: null, serie: "Città di Pistoia", nome_moderno: null,
    imponibile_medio: 100, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 4, filtro: { serie: 20, quartiere, popolo: id },
  });
  const zona = (id: number, fuochi: number) => ({ id, fuochi, bocche: fuochi * 4, imponibile_medio: 100, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 4 });

  beforeEach(() => {
    risposta.dati = {
      ...DATI,
      luoghi: [...DATI.luoghi, cappella(1549, "Cap. di San Zelone", 30, 29), cappella(1551, "Cap. di San Giovanni Fuorcivitas", 50, 30)],
      pistoia: { fuochi: 80, bocche: 320, fuori_mura: 0, bocche_fuori_mura: 0, senza_quartiere: 0, bocche_senza_quartiere: 0, quartieri: [zona(30, 50), zona(29, 30)] },
    };
    ricevuti.inquadra = null;
    naviga.mockClear();
    url.search = "";
    url.hash = "";
    fetchFuochi.mockReset();
    fetchFuochi.mockResolvedValue({ data: [], pagination: { total: 0, page: 1, limit: 20, totalPages: 0 } });
  });

  it("al posto delle cappelle c'è il simbolo, con i confini tratteggiati e nessun'altra città", () => {
    renderPagina();
    expect(ricevuti.ids).toEqual([1, 2, 3]);
    expect(ricevuti.pisa).toBeNull();
    expect(ricevuti.pistoia?.numero).toBe("80");
    expect(ricevuti.pistoia?.approssimati).toHaveLength(5);
    expect(ricevuti.pistoia?.zone.map((z) => [z.nome, z.fuochi])).toEqual([["Porta Lucchese", 50], ["Porta Guidi", 30], ["Porta Caldatica", 0], ["Porta Sant'Andrea", 0]]);
    fireEvent.click(screen.getByRole("button", { name: /Città di Pistoia/ }));
    expect(ricevuti.inquadra).toEqual({ cosa: "pistoia" });
  });

  it("il pannello non parla di cappelle fuori dalle mura, e la legenda dice che i confini sono approssimati", () => {
    url.search = "?pistoia=29";
    renderPagina();
    expect(ricevuti.pistoia?.scelto).toBe(29);
    act(() => ricevuti.onDentro("pistoia"));
    expect(screen.getByText(/fuochi, 37,5% della città/)).toBeTruthy();
    expect(screen.queryByText(/dentro le mura/)).toBeNull();
    expect(screen.queryByRole("region", { name: "Fuori dalle mura" })).toBeNull();
    expect(within(screen.getByRole("region", { name: "Quartiere scelto" })).getByRole("button", { name: /San Zelone/ })).toBeTruthy();
    expect(screen.getByText("Confini dei quartieri")).toBeTruthy();
    expect(screen.queryByText("descritto dalle fonti")).toBeNull();
  });

  it("dal quartiere e dalla cappella si vedono i fuochi giusti", async () => {
    url.search = "?luogo=1549";
    renderPagina();
    expect(ricevuti.inquadra).toEqual({ cosa: "pistoia" });
    act(() => ricevuti.onDentro("pistoia"));
    fireEvent.click(screen.getByRole("button", { name: /San Zelone/ }));
    await vi.waitFor(() => expect(fetchFuochi.mock.lastCall?.[0]).toMatchObject({ filterSerie: "20", filterQuartiere: "29", filterPopolo: "1549" }));
  });
});

describe("Volterra per contrada", () => {
  const contrada = (id: number, nome: string, fuochi: number, extra = {}): MappaLuoghi["luoghi"][number] => ({
    id, nome, fuochi, bocche: fuochi * 4, lat: 43.400337, lng: 10.860019, certezza: "solo_piviere", piviere: null, serie: "Città di Volterra", nome_moderno: null,
    imponibile_medio: 100, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 4, filtro: { serie: 32, popolo: id }, ...extra,
  });
  const VOLTERRA: MappaLuoghi = {
    ...DATI,
    fuochi: 170,
    luoghi: [
      ...DATI.luoghi,
      contrada(1712, "Contr. di Piazza", 30),
      contrada(1716, "Contr. di San Giusto", 17, { certezza: "sicura", lat: 43.415847, lng: 10.850295 }),
      contrada(1752, "Città di Volterra", 3, { certezza: "sicura", filtro: undefined }),
    ],
  };

  beforeEach(() => {
    risposta.dati = VOLTERRA;
    ricevuti.inquadra = null;
    naviga.mockClear();
    url.search = "";
    url.hash = "";
    fetchFuochi.mockReset();
    fetchFuochi.mockResolvedValue({ data: [{ id: 1, nome: "Fuoco", mestiere: "", imponibile: 1 }], pagination: { total: 1, page: 1, limit: 20, totalPages: 1 } });
  });

  it("al posto delle contrade c'è il simbolo, che conta anche i fuochi senza contrada", () => {
    renderPagina();
    expect(ricevuti.ids).toEqual([1, 2, 3]);
    expect(ricevuti.volterra?.numero).toBe("50");
    expect(ricevuti.volterra?.zone).toHaveLength(8);
    expect(ricevuti.volterra?.zone.filter((z) => z.fuochi > 0).map((z) => [z.nome, z.fuochi])).toEqual([["Piazza", 30], ["San Giusto", 17]]);
    fireEvent.click(screen.getByRole("button", { name: /Città di Volterra/ }));
    expect(ricevuti.inquadra).toEqual({ cosa: "volterra" });
  });

  it("?luogo= di una contrada apre la città con la sua scheda e i suoi fuochi", async () => {
    url.search = "?luogo=1712";
    renderPagina();
    expect(ricevuti.inquadra).toEqual({ cosa: "volterra" });
    expect(ricevuti.volterra?.scelto).toBe(1712);
    expect(screen.queryByText("Il luogo richiesto non è localizzato sulla mappa")).toBeNull();
    act(() => ricevuti.onDentro("volterra"));
    expect(screen.getByText(/fuochi, 60% della città/)).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Senza contrada" })).getByText("3")).toBeTruthy();
    expect(screen.getByText(/^Confini indicativi/)).toBeTruthy();
    expect((screen.getByLabelText("Colora per") as HTMLSelectElement).selectedOptions[0].textContent).toBe("Contrada");
    fireEvent.click(screen.getByRole("button", { name: "Mostra i fuochi (30)" }));
    await screen.findByRole("button", { name: /^Fuoco/ });
    expect(fetchFuochi.mock.lastCall?.[0]).toMatchObject({ filterSerie: "32", filterPopolo: "1712" });
    fireEvent.click(screen.getByRole("button", { name: "Torna alla scheda" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Mostra i fuochi (30)" }));
  });

  it("scegliere una contrada cambia l'URL; una senza fuochi non dà l'avviso di luogo mancante", () => {
    renderPagina();
    act(() => ricevuti.onDentro("volterra"));
    fireEvent.click(screen.getByRole("button", { name: /^Montebradoni/ }));
    expect(naviga).toHaveBeenLastCalledWith({ search: "?luogo=1717", hash: "" }, { replace: true });
    cleanup();
    url.search = "?luogo=1717";
    renderPagina();
    expect(screen.queryByText("Il luogo richiesto non è localizzato sulla mappa")).toBeNull();
    act(() => ricevuti.onDentro("volterra"));
    expect((screen.getByRole("button", { name: "Mostra i fuochi (0)" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("dal menu di una zona si passa alla Consultazione, con il ritorno alla contrada", () => {
    renderPagina();
    act(() => ricevuti.volterra!.onMenu(1716, { x: 1, y: 1 }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Apri nella Consultazione" }));
    expect(filtriPassati.ultimo).toMatchObject({ filterSerie: "32", filterPopolo: "1716" });
    expect(naviga.mock.calls).toEqual([[{ search: "?luogo=1716", hash: "" }, { replace: true }], ["/"]]);
  });

  it("la legenda dei confini c'è solo quando la mappa è su Volterra", () => {
    renderPagina();
    const legenda = () => screen.queryByRole("region", { name: "Confini delle contrade" });
    expect(legenda()).toBeNull();
    act(() => ricevuti.onDentro("volterra"));
    expect(legenda()?.textContent).toMatch(/descritto dalle fonti.*approssimato$/);
    act(() => ricevuti.onDentro("pisa"));
    expect(legenda()).toBeNull();
  });

  it("se la ricerca non trova fuochi a Volterra il simbolo non c'è", () => {
    risposta.dati = DATI;
    renderPagina();
    expect(ricevuti.volterra).toBeNull();
    act(() => ricevuti.onDentro("volterra"));
    expect(screen.queryByRole("region", { name: "Confini delle contrade" })).toBeNull();
  });
});

describe("San Miniato per terziere", () => {
  const luogo = (id: number, nome: string, fuochi: number, extra = {}): MappaLuoghi["luoghi"][number] => ({
    id, nome, fuochi, bocche: fuochi * 4, lat: 43.67965, lng: 10.85171, certezza: "sicura", piviere: "Città e contado di San Miniato", serie: "Contado Fiorentino", nome_moderno: null,
    imponibile_medio: 100, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 4, filtro: { serie: 3, popolo: id }, ...extra,
  });
  const SAN_MINIATO: MappaLuoghi = {
    ...DATI,
    fuochi: 170,
    luoghi: [
      ...DATI.luoghi,
      luogo(115, "Com. S. Miniato, Terziere di Poggiguisi", 30),
      luogo(116, "Com. S. Miniato, Terziere di fuori porta", 20),
      luogo(117, "Vil. Selva", 4, { certezza: "solo_piviere" }),
    ],
  };

  beforeEach(() => {
    risposta.dati = SAN_MINIATO;
    ricevuti.inquadra = null;
    naviga.mockClear();
    url.search = "";
    url.hash = "";
  });

  it("al posto dei due terzieri c'è il simbolo; Castelvecchio è disegnato senza numeri", () => {
    renderPagina();
    expect(ricevuti.ids).toEqual([1, 2, 3, 117]);
    expect(ricevuti.sanMiniato?.numero).toBe("50");
    expect(ricevuti.sanMiniato?.zone.map((z) => [z.nome, z.fuochi, z.senzaDati])).toEqual([
      ["Poggighisi", 30, undefined],
      ["Fuoriporta", 20, undefined],
      ["Castelvecchio", 0, "non registrato"],
    ]);
    expect(ricevuti.volterra).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Città di San Miniato/ }));
    expect(ricevuti.inquadra).toEqual({ cosa: "sanMiniato" });
  });

  it("?luogo= di un terziere apre la città con la sua scheda", () => {
    url.search = "?luogo=115";
    renderPagina();
    expect(ricevuti.inquadra).toEqual({ cosa: "sanMiniato" });
    expect(ricevuti.sanMiniato?.scelto).toBe(115);
    act(() => ricevuti.onDentro("sanMiniato"));
    expect(screen.getByText(/fuochi, 60% della città/)).toBeTruthy();
    expect(screen.queryByRole("region", { name: "Senza contrada" })).toBeNull();
    expect(screen.getByRole("region", { name: "Confini dei terzieri" }).textContent).toMatch(/approssimato.*non registrato nel catasto$/);
    expect((screen.getByLabelText("Colora per") as HTMLSelectElement).selectedOptions[0].textContent).toBe("Terziere");
  });

  it("Castelvecchio si sceglie dalla mappa e dall'elenco: spiega perché è vuoto e non entra nell'URL", () => {
    url.search = "?luogo=115";
    renderPagina();
    act(() => ricevuti.onDentro("sanMiniato"));
    act(() => ricevuti.sanMiniato!.onScegli(-1));
    expect(naviga).toHaveBeenLastCalledWith({ search: "", hash: "" }, { replace: true });
    expect(ricevuti.sanMiniato?.scelto).toBe(-1);
    expect(screen.getByText(/^Il catasto non ha una voce per questo terziere/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^Mostra i fuochi/ })).toBeNull();
    const riga = screen.getByRole("button", { name: /^Castelvecchio/ });
    expect(riga.textContent).toContain("non registrato");
    fireEvent.click(riga);
    expect(ricevuti.sanMiniato?.scelto).toBe(115);
  });

  it("in città i luoghi del contado senza posizione non si disegnano, ma si aprono dal pannello", () => {
    renderPagina();
    act(() => ricevuti.onDentro("sanMiniato"));
    expect(ricevuti.ids).toEqual([1, 2, 3]);
    fireEvent.click(screen.getByRole("button", { name: "Vil. Selva (4)" }));
    expect(ricevuti.selezionato).toBe(117);
    expect(screen.getByRole("button", { name: "Mostra i fuochi (4)" })).toBeTruthy();
  });
});

describe("Prato per porta", () => {
  const luogo = (id: number, nome: string, fuochi: number, extra = {}): MappaLuoghi["luoghi"][number] => ({
    id, nome, fuochi, bocche: fuochi * 4, lat: 43.880622, lng: 11.096792, certezza: "solo_piviere", piviere: "Città e sobborghi di Prato", serie: "Contado Fiorentino", nome_moderno: null,
    imponibile_medio: 100, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 4, filtro: { serie: 2, popolo: id }, ...extra,
  });

  beforeEach(() => {
    risposta.dati = {
      ...DATI,
      fuochi: 170,
      luoghi: [
        ...DATI.luoghi,
        luogo(619, "Pop. Travaglio", 30),
        // Una porta messa per errore fuori città entra comunque nella sua zona.
        luogo(621, "Pop. Leone o Fuia", 10, { lat: 43.823705, lng: 11.090226, certezza: "localita" }),
        luogo(653, "Vil. S. Giusto", 5, { piviere: "Contado di Prato" }),
      ],
    };
    ricevuti.inquadra = null;
    url.search = "?luogo=621";
    url.hash = "";
  });

  it("le porte non sono cerchi ma zone, e ?luogo= apre la città con la scheda della porta", () => {
    renderPagina();
    expect(ricevuti.ids).toEqual([1, 2, 3, 653]);
    expect(ricevuti.prato).toMatchObject({ numero: "40", scelto: 621 });
    expect(ricevuti.prato?.zone).toHaveLength(8);
    expect(ricevuti.inquadra).toEqual({ cosa: "prato" });
    act(() => ricevuti.onDentro("prato"));
    expect(screen.getByText(/fuochi, 25% della città/)).toBeTruthy();
    expect(screen.getByRole("region", { name: "Confini delle porte" })).toBeTruthy();
    expect((screen.getByLabelText("Colora per") as HTMLSelectElement).selectedOptions[0].textContent).toBe("Porta");
  });

  it("i luoghi del contado senza posizione stanno nel pannello, non sopra le zone", () => {
    renderPagina();
    act(() => ricevuti.onDentro("prato"));
    expect(ricevuti.ids).toEqual([1, 2, 3]);
    expect(screen.getByRole("button", { name: "Vil. S. Giusto (5)" })).toBeTruthy();
  });
});
