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

/** La 021 si prova sulle coordinate vere, quelle della 007 e della 011, in una tabella temporanea. */
describe("migrazione 021: le otto porte di Prato", () => {
  const PORTE = [618, 619, 620, 621, 622, 623, 624, 625];
  let db: PoolConnection;
  let prima: Map<number, any>;
  let dopo: Map<number, any>;

  const applica = async (file: string) => {
    for (const s of await leggi(file)) await db.query(s);
  };
  const righe = async () => {
    const [r]: any = await db.query(
      "SELECT id_registrazione AS id, lat, lng, certezza, nome_moderno, fonte, note, revisionato FROM luoghi_geo",
    );
    return new Map<number, any>(r.map((x: any) => [x.id, x]));
  };
  const diversi = (a: Map<number, any>, b: Map<number, any>) =>
    [...b].filter(([id, r]) => JSON.stringify(r) !== JSON.stringify(a.get(id))).map(([id]) => id).sort((x, y) => x - y);

  beforeAll(async () => {
    db = await pool.getConnection();
    await db.query("CREATE TEMPORARY TABLE luoghi_geo_prova LIKE luoghi_geo");
    await db.query("ALTER TABLE luoghi_geo_prova RENAME TO luoghi_geo");
    await applica("007_luoghi_geo_automatici.sql");
    await applica("011_luoghi_geo_popoli.sql");
    prima = await righe();
    await applica("021_posizione_porte_prato.sql");
    dopo = await righe();
  });

  afterAll(async () => {
    db.destroy();
    await pool.end();
  });

  it("sposta solo le otto porte e le segna come revisionate", () => {
    expect(diversi(prima, dopo)).toEqual(PORTE);
    for (const id of PORTE) {
      expect(dopo.get(id)).toMatchObject({ fonte: "Repetti: PRATO nella Valle del Bisenzio", note: "rivista", revisionato: 1 });
    }
    expect(PORTE.filter((id) => dopo.get(id).certezza === "sicura")).toEqual([619, 620, 621, 623]);
    expect(PORTE.filter((id) => dopo.get(id).certezza === "approssimata")).toEqual([618, 622, 624, 625]);
  });

  it("dà a ogni porta un punto solo suo, dentro il cerchio nuovo delle mura", () => {
    const punti = PORTE.map((id) => `${dopo.get(id).lat} ${dopo.get(id).lng}`);
    expect(new Set(punti).size).toBe(PORTE.length);
    for (const id of PORTE) {
      const { lat, lng } = dopo.get(id);
      expect(Number(lat)).toBeGreaterThan(43.8763);
      expect(Number(lat)).toBeLessThan(43.8851);
      expect(Number(lng)).toBeGreaterThan(11.0886);
      expect(Number(lng)).toBeLessThan(11.1024);
    }
    // Leone o Fuia era sulla località «Il Leone», a sud di Prato.
    expect(dopo.get(621)).toMatchObject({ lat: "43.879640", lng: "11.093450", nome_moderno: "Porta Fuia" });
  });

  it("non tocca una porta già rivista a mano e si può rieseguire senza effetti", async () => {
    await applica("021_posizione_porte_prato.sql");
    expect(await righe()).toEqual(dopo);
    await db.query("UPDATE luoghi_geo SET lat = 43.880622, lng = 11.096792 WHERE id_registrazione = 618");
    const rivista = await righe();
    await applica("021_posizione_porte_prato.sql");
    expect(await righe()).toEqual(rivista);
  });
});
