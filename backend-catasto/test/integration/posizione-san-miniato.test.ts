import "./env.js";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { PoolConnection } from "mysql2/promise";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import pool from "../../src/config/db.js";

const MIGRAZIONI = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../migrations");

const leggi = async (file: string): Promise<string[]> =>
  (await readFile(path.join(MIGRAZIONI, file), "utf8"))
    .split(/;\s*(?:\r?\n|$)/)
    .map((s) => s.replace(/^\s*--.*$/gm, "").trim())
    .filter(Boolean);

/** La 015 si prova sulle coordinate vere, quelle della 007 e della 011, in una tabella temporanea. */
describe("migrazione 015: posizione di San Miniato", () => {
  let db: PoolConnection;
  let prima: Map<number, string>;
  let dopo: Map<number, string>;

  const applica = async (file: string) => {
    for (const s of await leggi(file)) await db.query(s);
  };
  const punti = async () => {
    const [righe]: any = await db.query("SELECT id_registrazione AS id, lat, lng FROM luoghi_geo");
    return new Map<number, string>(righe.map((r: any) => [r.id, `${r.lat} ${r.lng}`]));
  };

  beforeAll(async () => {
    db = await pool.getConnection();
    await db.query("CREATE TEMPORARY TABLE luoghi_geo_prova LIKE luoghi_geo");
    await db.query("ALTER TABLE luoghi_geo_prova RENAME TO luoghi_geo");
    await applica("007_luoghi_geo_automatici.sql");
    await applica("011_luoghi_geo_popoli.sql");
    // Una riga già rivista a mano resta com'è, anche se è sullo stesso punto.
    await db.query("UPDATE luoghi_geo SET revisionato = 1 WHERE id_registrazione = 147");
    prima = await punti();
    await applica("015_posizione_san_miniato.sql");
    dopo = await punti();
  });

  afterAll(async () => {
    db.destroy();
    await pool.end();
  });

  it("sposta i terzieri, i luoghi del contado sul loro punto e i due calcolati da lì, e nient'altro", () => {
    const spostati = [...dopo].filter(([id, punto]) => punto !== prima.get(id));
    expect(spostati.map(([id]) => id).sort((a, b) => a - b)).toEqual([
      115, 116, 117, 119, 120, 121, 125, 130, 132, 133, 135, 142, 143, 144, 145, 146, 152, 153,
    ]);
    expect(new Set(spostati.filter(([id]) => id < 152).map(([, punto]) => punto))).toEqual(new Set(["43.679650 10.851710"]));
    expect([dopo.get(152), dopo.get(153)]).toEqual(["43.679650 10.769547", "43.627128 10.779087"]);
    expect(dopo.get(147)).toBe("43.566667 10.850000");
  });

  it("si può rieseguire senza effetti", async () => {
    await applica("015_posizione_san_miniato.sql");
    expect(await punti()).toEqual(dopo);
  });
});
