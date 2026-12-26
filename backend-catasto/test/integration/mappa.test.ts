import "./env.js";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import type { ApiResponse, Fuoco } from "@catasto/shared";
import pool from "../../src/config/db.js";
import { CatastoService } from "../../src/services/catasto.service.js";
import { MappaService } from "../../src/services/mappa.service.js";

afterAll(() => pool.end());
beforeEach(() => MappaService.clearCache());

const totale = async (filters: Record<string, unknown>) =>
  ((await CatastoService.searchFuochi(filters, { page: 1, limit: 1, sort_by: "nome", order: "ASC" }, "table")) as ApiResponse<Fuoco[]>)
    .pagination?.total;

describe("mappa su MySQL", () => {
  it("luoghi in mappa e non localizzati sommano ai fuochi della tabella", async () => {
    const mappa = await MappaService.searchLuoghi({});
    expect(mappa.disponibile).toBe(true);
    const inMappa = mappa.luoghi.reduce((s, l) => s + l.fuochi, 0);
    expect(inMappa + mappa.non_localizzati.fuochi).toBe(mappa.fuochi);
    expect(mappa.fuochi).toBe(await totale({}));
  });

  it("le bocche sono i parenti registrati dei fuochi, e un fuoco senza parenti resta contato", async () => {
    const [[{ n }]]: any = await pool.query("SELECT COUNT(*) AS n FROM parenti p JOIN fuochi f ON f.ID_Fuochi = p.ID_FUOCO");
    const mappa = await MappaService.searchLuoghi({});
    expect(Number(n)).toBeGreaterThan(0);
    expect(mappa.bocche).toBe(Number(n));
    expect(mappa.luoghi.reduce((s, l) => s + l.bocche, 0) + mappa.non_localizzati.bocche).toBe(Number(n));
    // Unire i parenti non deve moltiplicare i fuochi.
    expect(mappa.fuochi).toBe(await totale({}));
  });

  it("un luogo con coordinate compare con i suoi aggregati e rispetta i filtri", async () => {
    const [[luogo]]: any = await pool.query(
      "SELECT f.id_registrazione AS id, COUNT(*) AS n FROM fuochi f GROUP BY f.id_registrazione ORDER BY n DESC LIMIT 1",
    );
    await pool.query(
      `INSERT INTO luoghi_geo (id_registrazione, lat, lng, certezza, nome_moderno, revisionato)
       VALUES (?, 43.5, 11.2, 'sicura', 'Prova', 1)
       ON DUPLICATE KEY UPDATE lat = 43.5, lng = 11.2, certezza = 'sicura', nome_moderno = 'Prova', revisionato = 1`,
      [luogo.id],
    );
    const mappa = await MappaService.searchLuoghi({});
    const trovato = mappa.luoghi.find((l) => l.id === Number(luogo.id));
    expect(trovato).toMatchObject({ lat: 43.5, lng: 11.2, certezza: "sicura", nome_moderno: "Prova", fuochi: Number(luogo.n) });
    expect(trovato!.quota_mestiere).toBeGreaterThanOrEqual(0);
    expect(trovato!.quota_mestiere).toBeLessThanOrEqual(1);

    const filtrata = await MappaService.searchLuoghi({ mestiere: "99999" });
    expect(filtrata).toMatchObject({ luoghi: [], fuochi: 0 });
  });

  it("Firenze per gonfalone c'è solo dopo la correzione dei luoghi, e somma ai fuochi della sua serie", async () => {
    expect((await MappaService.searchLuoghi({})).firenze).toBeUndefined();
    // Il luogo che nel dump vero aggiunge la migrazione 012, con tre fuochi di cui uno senza imponibile.
    await pool.query("INSERT INTO t_pivieri (id_piviere, nome_piviere) VALUES (16, 'Gonfalone Scala')");
    await pool.query("INSERT INTO t_struttura_catastale VALUES (1754, 1, NULL, 16, NULL)");
    await pool.query(`INSERT INTO fuochi (ID_Fuochi, Nome_Fuoco, id_registrazione, Imponibile_Fuoco, Mestiere_Fuoco) VALUES
      (990001, 'Prova uno', 1754, 100, 1), (990002, 'Prova due', 1754, 300, 0), (990003, 'Prova tre', 1754, NULL, NULL)`);
    try {
      MappaService.clearCache();
      const { firenze, non_localizzati, luoghi } = await MappaService.searchLuoghi({});
      const scala = firenze!.gonfaloni.find((g) => g.id === 16);
      expect(scala).toMatchObject({ fuochi: 3, per_serie: [3, 0, 0], imponibile_medio: 200, quota_migrazione: 0, bocche: 0, bocche_per_serie: [0, 0, 0], ampiezza_media: 0 });
      expect(scala!.quota_mestiere).toBeCloseTo(1 / 3);
      const somma = firenze!.gonfaloni.reduce((s, g) => s + g.fuochi, firenze!.senza_gonfalone);
      expect(somma).toBe(firenze!.fuochi);
      expect(firenze!.fuochi).toBeLessThanOrEqual(non_localizzati.fuochi);
      expect(luoghi.some((l) => l.id === 1754)).toBe(false);
      // I filtri del gonfalone danno nella tabella lo stesso numero della mappa.
      expect(await totale({ piviere: "16" })).toBe(3);
    } finally {
      await pool.query("DELETE FROM fuochi WHERE ID_Fuochi IN (990001, 990002, 990003)");
      await pool.query("DELETE FROM t_struttura_catastale WHERE id_registrazione = 1754");
      await pool.query("DELETE FROM t_pivieri WHERE id_piviere = 16");
    }
  });
});
