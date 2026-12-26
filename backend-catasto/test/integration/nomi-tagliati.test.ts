import "./env.js";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { PoolConnection } from "mysql2/promise";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import pool from "../../src/config/db.js";

const MIGRAZIONE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../migrations/025_nomi_tagliati_brunellesco.sql",
);

/** La 025 lavora sugli id del dump reale: si prova su una tabella temporanea, visibile solo a questa connessione. */
describe("migrazione 025: Brunellesco tagliato a 10 lettere", () => {
  let db: PoolConnection;
  let statements: string[];

  const applica = async () => {
    for (const s of statements) await db.query(s);
  };
  const nomi = async () => {
    const [righe]: any = await db.query("SELECT ID_Fuochi AS id, Nome_Fuoco AS nome FROM fuochi ORDER BY ID_Fuochi");
    return righe.map((r: { id: number; nome: string }) => [r.id, r.nome]);
  };

  beforeAll(async () => {
    statements = (await readFile(MIGRAZIONE, "utf8"))
      .split(/;\s*(?:\r?\n|$)/)
      .map((s) => s.replace(/^\s*--.*$/gm, "").trim())
      .filter(Boolean);
    db = await pool.getConnection();
    await db.query("CREATE TEMPORARY TABLE fuochi_prova LIKE fuochi");
    await db.query("ALTER TABLE fuochi_prova RENAME TO fuochi");
    await db.query(`INSERT INTO fuochi (ID_Fuochi, Nome_Fuoco) VALUES
      (7696, 'FILIPPO BRUNELLESC'), (7799, 'ANTONIO NESO BRUNELLESCHI'),
      (8232, 'BRUNELLESC ALDEROTTO BRUNELLESCHI'), (8242, 'TOMMASO BRUNELLESC')`);
  });

  // La tabella temporanea vive quanto la connessione: si chiude, non torna nel pool.
  afterAll(async () => {
    db.destroy();
    await pool.end();
  });

  it("completa i tre nomi, lascia gli altri e si può rieseguire", async () => {
    const attesi = [
      [7696, "FILIPPO BRUNELLESCO"],
      [7799, "ANTONIO NESO BRUNELLESCHI"],
      [8232, "BRUNELLESCO ALDEROTTO BRUNELLESCHI"],
      [8242, "TOMMASO BRUNELLESCO"],
    ];
    await applica();
    expect(await nomi()).toEqual(attesi);
    await applica();
    expect(await nomi()).toEqual(attesi);
  });

  it("non tocca un fuoco con lo stesso id e un altro nome", async () => {
    await db.query("UPDATE fuochi SET Nome_Fuoco = 'FILIPPO DI SER BRUNELLESCO' WHERE ID_Fuochi = 7696");
    await applica();
    expect((await nomi())[0]).toEqual([7696, "FILIPPO DI SER BRUNELLESCO"]);
  });
});
