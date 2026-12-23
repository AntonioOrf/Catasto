import "./env.js";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { PoolConnection } from "mysql2/promise";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import pool from "../../src/config/db.js";
import { normalizeLabel } from "../../src/models/traduzioni.model.js";

const MIGRAZIONI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../migrations");
const TABELLE = [
  "parenti", "mestieri", "immigrazione", "particolarita_parenti", "statocivile_parenti", "rapporti_parentela", "traduzioni_lookup",
];

const leggi = async (file: string): Promise<string[]> =>
  (await readFile(path.join(MIGRAZIONI, file), "utf8"))
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.replace(/^\s*--.*$/gm, "").trim())
    .filter(Boolean);

/**
 * La migrazione 014 lavora sui codici e sulle etichette del dump reale, che il
 * dump di prova non ha: si esegue su tabelle temporanee, che nascondono quelle
 * vere solo per questa connessione.
 */
describe("migrazione 014: codici speciali delle età ed etichette", () => {
  let db: PoolConnection;
  let statements: string[];

  const applica = async () => {
    for (const s of statements) await db.query(s);
  };
  const stato = async () => {
    const righe = [];
    for (const t of TABELLE) righe.push((await db.query(`SELECT * FROM ${t} ORDER BY 1, 2`))[0]);
    return righe;
  };

  beforeAll(async () => {
    statements = await leggi("014_eta_codici_speciali.sql");
    db = await pool.getConnection();
    for (const t of TABELLE) {
      await db.query(`CREATE TEMPORARY TABLE ${t}_prova LIKE ${t}`);
      await db.query(`ALTER TABLE ${t}_prova RENAME TO ${t}`);
    }
    await db.query("INSERT INTO parenti (ID_FUOCO, Eta) VALUES (1, 78), (1, 79), (1, 80), (1, 81), (1, 88), (1, 89), (1, 90), (1, 91), (1, 99), (1, 1), (1, NULL)");
    await db.query(`INSERT INTO mestieri VALUES (8, '"Messere"" (titolo non precisato)"'), (13, 'Lavoratori dell''amminstrazione comunale'),
      (49, 'orago, gioelliere, intagliatore, orpellaio'), (77, 'maestro di grammatica, maestro dell''abaco, studente, ripetitore, "ser"""'), (67, 'sarto')`);
    await db.query(`INSERT INTO immigrazione VALUES (1, 'Proveniente da una località\u00a0 del territorio fiorentino'),
      (3, 'Proveniente da una località\u00a0 italiana non soggetta a Firenze'), (5, 'Proveniente da un altro paese che non sia nè l''Italia né la Germania'),
      (8, 'Residente in un altro paese che non sia nè l''talia nè la Germania')`);
    await db.query(`INSERT INTO particolarita_parenti VALUES (9, 'persona recentemente deceduta e cancellata dalla dichiarazione come “bocca""')`);
    await db.query(`INSERT INTO statocivile_parenti VALUES (8, 'neoisposata dopo la prima dichiarazione e prima della chiusura del registro, eventualmente aggiunta alla nuova famiglia')`);
    await db.query(`INSERT INTO rapporti_parentela VALUES (8, 'bambino allevato "per amore di Dio"""'), (98, 'parentela piÃ¹ lontana con il 1')`);
    for (const f of ["003_traduzioni_lookup_seed.sql", "004_traduzioni_lookup_dump.sql"]) {
      for (const s of await leggi(f)) await db.query(s);
    }
    await applica();
  });

  // Le tabelle temporanee vivono quanto la connessione: si chiude, non torna nel pool.
  afterAll(async () => {
    db.destroy();
    await pool.end();
  });

  it("89 diventa 0, 79 diventa assente, le altre età non cambiano", async () => {
    const [righe]: any = await db.query("SELECT Eta FROM parenti ORDER BY ID_Parente");
    expect(righe.map((r: { Eta: number | null }) => r.Eta)).toEqual([78, null, 80, 81, 88, 0, 90, 91, 99, 1, null]);
  });

  it("corregge i refusi e lascia le altre etichette", async () => {
    const [mestieri]: any = await db.query("SELECT Mestiere AS m FROM mestieri ORDER BY id");
    expect(mestieri.map((r: { m: string }) => r.m)).toEqual([
      '"Messere" (titolo non precisato)',
      "Lavoratori dell'amministrazione comunale",
      "orafo, gioelliere, intagliatore, orpellaio",
      "sarto",
      'maestro di grammatica, maestro dell\'abaco, studente, ripetitore, "ser"',
    ]);
    const [parentele]: any = await db.query("SELECT Parentela AS p FROM rapporti_parentela ORDER BY ID_Parentela");
    expect(parentele.map((r: { p: string }) => r.p)).toEqual(['bambino allevato "per amore di Dio"', "parentela più lontana con il 1"]);
  });

  it("toglie gli spazi doppi e gli accenti sbagliati dalle provenienze", async () => {
    const [righe]: any = await db.query("SELECT Immigrazione AS i FROM immigrazione ORDER BY Id");
    expect(righe.map((r: { i: string }) => r.i)).toEqual([
      "Proveniente da una località del territorio fiorentino",
      "Proveniente da una località italiana non soggetta a Firenze",
      "Proveniente da un altro paese che non sia né l'Italia né la Germania",
      "Residente in un altro paese che non sia né l'Italia né la Germania",
    ]);
  });

  it("ogni etichetta corretta ha ancora la traduzione inglese", async () => {
    for (const [tabella, colonna] of [
      ["mestieri", "Mestiere"], ["immigrazione", "Immigrazione"], ["particolarita_parenti", "ParticolaritaParenti"],
      ["statocivile_parenti", "StatoCivle"], ["rapporti_parentela", "Parentela"],
    ]) {
      const [etichette]: any = await db.query(`SELECT ${colonna} AS e FROM ${tabella}`);
      const [chiavi]: any = await db.query("SELECT valore_it AS k FROM traduzioni_lookup WHERE tabella = ? AND lingua = 'en'", [tabella]);
      // Lo stesso confronto che fa il server.
      const tradotte = new Set(chiavi.map((r: { k: string }) => normalizeLabel(r.k)));
      for (const { e } of etichette) expect(tradotte, `${tabella}: ${e}`).toContain(normalizeLabel(e));
    }
  });

  it("rieseguirla non cambia nulla", async () => {
    const prima = await stato();
    await applica();
    expect(await stato()).toEqual(prima);
  });
});
