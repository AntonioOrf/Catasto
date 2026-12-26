import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../config/db.js", () => ({ default: {} }));

const model = vi.hoisted(() => ({ aggregati: vi.fn(), luoghi: vi.fn() }));
vi.mock("../models/mappa.model.js", () => ({ MappaModel: model }));

const { MappaService, componiMappa, filtriDeiLuoghi, nomeLuogo } = await import("./mappa.service.js");

const geo = (id: number, extra: Record<string, unknown> = {}) => ({
  id,
  lat: 43.5,
  lng: 11.2,
  certezza: "sicura",
  nome_moderno: "MARCIALLA",
  serie: "Contado Fiorentino",
  piviere: "Piv. di San Piero in Bossolo",
  popolo: "Pop. S. Maria a Marcialla",
  quartiere: "Quart. di Santo Spirito",
  livelli: { serie: 1, quartiere: 2, piviere: 3, popolo: id },
  ...extra,
});
const agg = (id: number, fuochi: number, extra: Record<string, unknown> = {}) => ({
  id,
  fuochi,
  imponibile_medio: 100,
  con_imponibile: fuochi,
  con_mestiere: fuochi / 2,
  con_migrazione: 0,
  bocche: fuochi * 4.5,
  ...extra,
});

describe("componiMappa", () => {
  it("unisce aggregati e coordinate e calcola le quote", () => {
    const m = componiMappa([agg(1, 10)], [geo(1)], true);
    expect(m.luoghi).toEqual([
      expect.objectContaining({ id: 1, lat: 43.5, lng: 11.2, certezza: "sicura", nome: "Pop. S. Maria a Marcialla", fuochi: 10, bocche: 45, ampiezza_media: 4.5, quota_mestiere: 0.5 }),
    ]);
    expect(m).toMatchObject({ fuochi: 10, bocche: 45, non_localizzati: { fuochi: 0, bocche: 0, luoghi: 0 }, disponibile: true });
  });

  it("conta come non localizzati i luoghi senza coordinate, non trovati o assenti", () => {
    const m = componiMappa(
      [agg(1, 10), agg(2, 5), agg(3, 7), agg(4, 2)],
      [geo(1), geo(2, { lat: null, lng: null }), geo(3, { certezza: "non_trovata" })],
      true,
    );
    expect(m.luoghi.map((l) => l.id)).toEqual([1]);
    expect(m.non_localizzati).toEqual({ fuochi: 14, bocche: 63, luoghi: 3 });
    expect(m).toMatchObject({ fuochi: 24, bocche: 108 });
  });

  it("ordina per fuochi decrescenti", () => {
    const m = componiMappa([agg(1, 3), agg(2, 9)], [geo(1), geo(2)], true);
    expect(m.luoghi.map((l) => l.id)).toEqual([2, 1]);
  });
});

describe("Firenze per gonfalone", () => {
  const citta = (id: number, serie: number, piviere?: number, extra: Record<string, unknown> = {}) =>
    geo(id, { lat: null, lng: null, certezza: "non_trovata", popolo: null, livelli: { serie, ...(piviere && { piviere }) }, ...extra });
  const scala = citta(1754, 1, 16);

  it("somma le tre serie di un gonfalone con medie pesate", () => {
    const { firenze } = componiMappa(
      [
        agg(1754, 30, { imponibile_medio: 200, con_imponibile: 10, con_mestiere: 3, bocche: 120 }),
        agg(16, 10, { imponibile_medio: 50, con_imponibile: 5, con_mestiere: 5, bocche: 20 }),
        agg(1037, 10, { imponibile_medio: null, con_imponibile: 0, con_mestiere: 0, bocche: 20 }),
      ],
      [scala, citta(16, 2, 16), citta(1037, 7, 16)],
      true,
    );
    expect(firenze).toEqual({
      fuochi: 50,
      bocche: 160,
      senza_gonfalone: 0,
      luoghi: 3,
      gonfaloni: [{ id: 16, fuochi: 50, bocche: 160, per_serie: [30, 10, 10], bocche_per_serie: [120, 20, 20], imponibile_medio: 150, quota_mestiere: 0.16, quota_migrazione: 0, ampiezza_media: 3.2 }],
    });
  });

  it("conta a parte i fuochi senza gonfalone e lascia fuori gli altri luoghi", () => {
    const m = componiMappa([agg(1754, 4), agg(1756, 1), agg(1, 10)], [scala, citta(1756, 2), geo(1, { livelli: { serie: 3, popolo: 1 } })], true);
    expect(m.firenze).toMatchObject({ fuochi: 5, senza_gonfalone: 1, luoghi: 2 });
    expect(m.non_localizzati).toEqual({ fuochi: 5, bocche: 22.5, luoghi: 2 });
    expect(m.luoghi.map((l) => l.id)).toEqual([1]);
  });

  it("un luogo della città con coordinate non è contato due volte", () => {
    const m = componiMappa([agg(1754, 4)], [citta(1754, 1, 16, { lat: 43.7, lng: 11.2, certezza: "sicura" })], true);
    expect(m).toMatchObject({ luoghi: [], non_localizzati: { fuochi: 4, luoghi: 1 }, firenze: { fuochi: 4 } });
  });

  it("manca finché i gonfaloni di Santo Spirito non sono corretti (migrazione 012)", () => {
    expect(componiMappa([agg(1, 4)], [citta(1, 1, 1)], true).firenze).toBeUndefined();
  });

  it("con una ricerca senza fuochi in città resta, vuota", () => {
    expect(componiMappa([], [scala], true).firenze).toEqual({ fuochi: 0, bocche: 0, senza_gonfalone: 0, luoghi: 0, gonfaloni: [] });
  });
});

describe("Pisa per quartiere", () => {
  const cappella = (id: number, quartiere?: number) => geo(id, { livelli: { serie: 18, ...(quartiere && { quartiere, popolo: id }) } });
  const scala = geo(1754, { lat: null, lng: null, certezza: "non_trovata", livelli: { serie: 1, piviere: 16 } });

  it("somma le cappelle dentro le mura e tiene a parte quelle fuori e i fuochi senza quartiere", () => {
    const m = componiMappa(
      [
        agg(1314, 30, { imponibile_medio: 200, con_imponibile: 30, con_mestiere: 3, bocche: 120 }),
        agg(1323, 10, { imponibile_medio: 100, con_imponibile: 10, con_mestiere: 1, bocche: 20 }),
        agg(1325, 18),
        agg(1360, 70),
        agg(1755, 60),
        agg(1751, 1),
        agg(1, 5),
      ],
      [scala, cappella(1314, 20), cappella(1323, 20), cappella(1325, 20), cappella(1360, 22), cappella(1755, 35), cappella(1751), geo(1)],
      true,
    );
    expect(m.pisa).toMatchObject({ fuochi: 189, bocche: 810.5, fuori_mura: 18, bocche_fuori_mura: 81, senza_quartiere: 61, bocche_senza_quartiere: 274.5 });
    expect(m.pisa?.quartieri.map((q) => [q.id, q.fuochi])).toEqual([[22, 70], [20, 40]]);
    expect(m.pisa?.quartieri[1]).toEqual({ id: 20, fuochi: 40, bocche: 140, imponibile_medio: 175, quota_mestiere: 0.1, quota_migrazione: 0, ampiezza_media: 3.5 });
    // Le cappelle restano fra i luoghi, con i loro filtri.
    expect(m.luoghi.find((l) => l.id === 1314)?.filtro).toEqual({ serie: 18, quartiere: 20, popolo: 1314 });
  });

  it("manca finché le cappelle non sono corrette (migrazione 012)", () => {
    expect(componiMappa([agg(1314, 30)], [cappella(1314, 20)], true).pisa).toBeUndefined();
  });
});

describe("Pistoia per quartiere", () => {
  const cappella = (id: number, quartiere: number) => geo(id, { livelli: { serie: 20, quartiere, popolo: id } });

  it("somma le cappelle di ogni porta, anche senza la migrazione 012", () => {
    const m = componiMappa(
      [agg(1549, 40), agg(1550, 10), agg(1551, 100), agg(1, 5)],
      [cappella(1549, 29), cappella(1550, 29), cappella(1551, 30), geo(1)],
      true,
    );
    expect(m.pistoia).toMatchObject({ fuochi: 150, fuori_mura: 0, senza_quartiere: 0 });
    expect(m.pistoia?.quartieri.map((q) => [q.id, q.fuochi])).toEqual([[30, 100], [29, 50]]);
    expect(m.pisa).toBeUndefined();
  });
});

describe("filtriDeiLuoghi", () => {
  it("dà i livelli che isolano il luogo e tace quando prenderebbero anche altri fuochi", () => {
    const f = filtriDeiLuoghi([
      { id: 1, livelli: { serie: 1, piviere: 3, popolo: 10 } },
      { id: 2, livelli: { serie: 1, piviere: 3, popolo: 11 } },
      // Senza popolo: serie 1 + piviere 3 comprende anche i luoghi 1 e 2.
      { id: 3, livelli: { serie: 1, piviere: 3 } },
      { id: 4, livelli: { serie: 2 } },
      { id: 5, livelli: {} },
    ]);
    expect(f.get(1)).toEqual({ serie: 1, piviere: 3, popolo: 10 });
    expect(f.get(4)).toEqual({ serie: 2 });
    expect([3, 5].some((id) => f.has(id))).toBe(false);
  });
});

describe("nomeLuogo", () => {
  it("usa il popolo, poi il piviere (gonfalone, podesteria), il quartiere e la serie", () => {
    expect(nomeLuogo({ popolo: null, piviere: "Gonf. Carro", quartiere: "Quart. di Santa Croce", serie: "Firenze 1427" })).toBe("Gonf. Carro");
    expect(nomeLuogo({ popolo: null, piviere: null, quartiere: null, serie: "Città di Arezzo" })).toBe("Città di Arezzo");
  });
});

describe("MappaService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    MappaService.clearCache();
  });

  it("applica i filtri della ricerca semplice e mette in cache le coordinate", async () => {
    model.aggregati.mockResolvedValue([agg(1, 4)]);
    model.luoghi.mockResolvedValue([geo(1)]);
    await MappaService.searchLuoghi({ mestiere: "3" });
    await MappaService.searchLuoghi({ mestiere: "1" });
    const [filtri] = model.aggregati.mock.calls[0];
    expect(filtri.conditions).toMatch(/WHERE/);
    expect(filtri.params).toContain(3);
    expect(model.aggregati).toHaveBeenCalledTimes(2);
    expect(model.luoghi).toHaveBeenCalledTimes(1);
  });

  it("senza la tabella delle coordinate risponde con la mappa non disponibile", async () => {
    model.aggregati.mockResolvedValue([agg(1, 4)]);
    model.luoghi.mockRejectedValue(Object.assign(new Error("no table"), { code: "ER_NO_SUCH_TABLE" }));
    const m = await MappaService.searchLuoghi({});
    expect(m).toMatchObject({ disponibile: false, luoghi: [], non_localizzati: { fuochi: 4, luoghi: 1 } });
  });

  it("propaga gli altri errori del database", async () => {
    model.aggregati.mockResolvedValue([]);
    model.luoghi.mockRejectedValue(new Error("connessione persa"));
    await expect(MappaService.searchLuoghi({})).rejects.toThrow("connessione persa");
  });
});
