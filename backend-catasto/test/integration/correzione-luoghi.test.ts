import "./env.js";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { PoolConnection } from "mysql2/promise";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import pool from "../../src/config/db.js";

const MIGRAZIONE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../migrations/012_correzione_luoghi.sql");

/**
 * La migrazione 012 lavora sugli id del dump reale, che il dump di prova non
 * ha. Qui si esegue su tabelle temporanee con le righe del dump che la
 * riguardano: nascondono quelle vere solo per questa connessione.
 */
describe("migrazione 012: luoghi dei fuochi", () => {
  let db: PoolConnection;
  let statements: string[];

  const applica = async () => {
    for (const s of statements) await db.query(s);
  };
  const luogoDi = async (id: number) => {
    const [[riga]]: any = await db.query("SELECT id_registrazione AS luogo FROM fuochi WHERE ID_Fuochi = ?", [id]);
    return riga.luogo;
  };

  beforeAll(async () => {
    statements = (await readFile(MIGRAZIONE, "utf8"))
      .split(/;\s*(?:\r?\n|$)/)
      .map((s) => s.replace(/^\s*--.*$/gm, "").trim())
      .filter(Boolean);
    db = await pool.getConnection();
    for (const t of ["t_serie", "t_quartieri", "t_pivieri", "t_struttura_catastale", "fuochi", "luoghi_geo"]) {
      await db.query(`CREATE TEMPORARY TABLE ${t}_prova LIKE ${t}`);
      await db.query(`ALTER TABLE ${t}_prova RENAME TO ${t}`);
    }
    await db.query(`INSERT INTO t_serie (id_serie, nome_serie) VALUES
      (1, 'Firenze 1427 (primi ufficiali)'), (2, 'Firenze 1428-1429 (Secondi Ufficiali)'),
      (18, 'Città di Pisa'), (19, 'Contado di Pisa'), (25, 'Val d''Arno di sotto'), (30, 'San Gimignano')`);
    await db.query(`INSERT INTO t_quartieri VALUES (1, 'Quart. di Santa Croce'), (3, 'Quart. di San Giovanni'), (4, 'Quartiere di Santo Spirito')`);
    await db.query(`INSERT INTO t_pivieri VALUES (1, 'Gonf. Nicchio'), (2, 'Gonf. Ferza'), (3, 'Gonf. Drago verde'), (4, 'Gonf. Carro'), (16, 'Gonfalone Scala')`);
    await db.query(`INSERT INTO t_struttura_catastale VALUES
      (1, 1, NULL, 1, NULL), (2, 1, NULL, 2, NULL), (3, 1, NULL, 3, NULL), (4, 1, 1, 4, NULL), (17, 2, 4, 1, NULL),
      (1354, 18, 22, NULL, 1300), (1380, 18, 23, NULL, 1326), (1397, 19, 24, 138, 1342), (1398, 19, 24, 139, 1343),
      (1407, 19, 24, 139, 1352), (1646, 25, NULL, 161, 1587), (1647, 30, 31, NULL, NULL)`);
    await db.query(`INSERT INTO fuochi
      (ID_Fuochi, id_registrazione, Serie_Fuoco, Quartiere_Fuoco, Gonfalone_Fuoco, Popolo_Fuoco) VALUES
      (1, 1, 1, 1, 1, NULL), (2, 2, 1, 1, 2, NULL), (3, 3, 1, 1, 3, NULL), (4, 4, 1, 1, 4, NULL), (5, 4, 1, 2, 1, NULL),
      (6, 17, 2, 4, 0, NULL), (7, 17, 2, 1, 2, NULL), (8, 1354, 18, 5, NULL, NULL), (9, 1354, 18, 3, NULL, 9),
      (10, 1380, 19, 1, 3, 10), (11, 1380, 18, 4, NULL, 15), (12, 1397, 19, 1, 3, 1), (13, 1646, 30, 1, NULL, NULL),
      (14, 1646, 25, NULL, 2, 2)`);
    await applica();
  });

  // Le tabelle temporanee vivono quanto la connessione: si chiude, non torna nel pool.
  afterAll(async () => {
    db.destroy();
    await pool.end();
  });

  it.each([
    [1, 1754, "Scala"],
    [2, 1, "Nicchio"],
    [3, 2, "Ferza"],
    [4, 3, "Drago verde"],
    [6, 1756, "San Giovanni senza gonfalone"],
    [8, 1755, "Cittadini salvatici"],
    [10, 1407, "Lari"],
    [12, 1398, "Vicchio"],
    [13, 1647, "San Gimignano"],
  ])("il fuoco %i passa al luogo %i (%s)", async (id, luogo) => {
    expect(await luogoDi(id)).toBe(luogo);
  });

  it.each([
    [5, 4, "Carro"],
    [7, 17, "Nicchio 1428-1429"],
    [9, 1354, "San Chimento"],
    [11, 1380, "San Silvestro"],
    [14, 1646, "Santa Croce"],
  ])("il fuoco %i resta al luogo %i (%s)", async (id, luogo) => {
    expect(await luogoDi(id)).toBe(luogo);
  });

  it("i gonfaloni di Santo Spirito hanno il loro quartiere", async () => {
    const [righe]: any = await db.query("SELECT id_registrazione AS id FROM t_struttura_catastale WHERE id_serie = 1 AND id_quartiere = 4 ORDER BY id");
    expect(righe.map((r: { id: number }) => r.id)).toEqual([1, 2, 3, 1754]);
  });

  it("ripetere lo spostamento non cambia nulla", async () => {
    const spostamento = statements.find((s) => s.startsWith("UPDATE fuochi"))!;
    const [esito]: any = await db.query(spostamento);
    expect(esito.affectedRows).toBe(0);
  });

  it("non tocca una copia con altri dati: il dump di prova resta com'era", async () => {
    const [[riga]]: any = await pool.query("SELECT COUNT(*) AS n FROM t_struttura_catastale");
    expect(Number(riga.n)).toBe(4);
  });
});
