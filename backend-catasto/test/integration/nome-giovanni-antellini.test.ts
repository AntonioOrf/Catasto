import "./env.js";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { PoolConnection } from "mysql2/promise";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import pool from "../../src/config/db.js";

const MIGRAZIONE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../migrations/026_nome_giovanni_antellini.sql",
);

/** La 026 lavora sull'id del dump reale: si prova su una tabella temporanea, visibile solo a questa connessione. */
describe("migrazione 026: Giovanni Antellini, trascritto Rutellini", () => {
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
    // Il secondo fuoco è inventato: stesso nome, altro id, non va toccato.
    await db.query(`INSERT INTO fuochi (ID_Fuochi, Nome_Fuoco) VALUES
      (55915, 'GIOVANNI RUTELLINI'), (55916, 'GIOVANNI RUTELLINI')`);
  });

  // La tabella temporanea vive quanto la connessione: si chiude, non torna nel pool.
  afterAll(async () => {
    db.destroy();
    await pool.end();
  });

  it("corregge solo il fuoco 55915 e si può rieseguire", async () => {
    const attesi = [
      [55915, "GIOVANNI ANTELLINI"],
      [55916, "GIOVANNI RUTELLINI"],
    ];
    await applica();
    expect(await nomi()).toEqual(attesi);
    await applica();
    expect(await nomi()).toEqual(attesi);
  });

  it("non tocca il fuoco se ha già un altro nome", async () => {
    await db.query("UPDATE fuochi SET Nome_Fuoco = 'GIOVANNI DI ANTELLINO' WHERE ID_Fuochi = 55915");
    await applica();
    expect((await nomi())[0]).toEqual([55915, "GIOVANNI DI ANTELLINO"]);
  });
});
