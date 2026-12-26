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

/** La 022 si prova sulle coordinate vere, quelle della 007 e della 011, in una tabella temporanea. */
describe("migrazione 022: il contado di Prato", () => {
  /** Stavano sul punto della città. */
  const SULLA_CITTA = [626, 630, 634, 635, 640, 647, 649, 653, 655, 656, 659, 662, 663, 665, 666, 669];
  const FUORI_POSTO = [632, 636, 638, 639, 644, 648];
  const CITTA = { lat: "43.880622", lng: "11.096792" };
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
  const sullaCitta = (r: Map<number, any>) =>
    [...r].filter(([, x]) => x.lat === CITTA.lat && x.lng === CITTA.lng).map(([id]) => id);

  beforeAll(async () => {
    db = await pool.getConnection();
    await db.query("CREATE TEMPORARY TABLE luoghi_geo_prova LIKE luoghi_geo");
    await db.query("ALTER TABLE luoghi_geo_prova RENAME TO luoghi_geo");
    for (const f of ["007_luoghi_geo_automatici.sql", "011_luoghi_geo_popoli.sql", "021_posizione_porte_prato.sql"]) await applica(f);
    prima = await righe();
    await applica("022_posizione_contado_prato.sql");
    dopo = await righe();
  });

  afterAll(async () => {
    db.destroy();
    await pool.end();
  });

  it("sposta solo i 22 luoghi previsti e li segna come revisionati", () => {
    const cambiati = diversi(prima, dopo);
    expect(cambiati).toEqual([...SULLA_CITTA, ...FUORI_POSTO].sort((a, b) => a - b));
    for (const id of cambiati) expect(dopo.get(id)).toMatchObject({ note: "rivista", revisionato: 1 });
    expect(cambiati.filter((id) => dopo.get(id).certezza !== "sicura")).toEqual([626, 656]);
    expect([626, 656].map((id) => dopo.get(id).certezza)).toEqual(["approssimata", "approssimata"]);
  });

  it("non lascia nessun luogo sul punto della città", () => {
    expect(sullaCitta(prima).sort((a, b) => a - b)).toEqual(SULLA_CITTA);
    expect(sullaCitta(dopo)).toEqual([]);
  });

  it("dà a ogni luogo un punto solo suo, dentro il contado di Prato", () => {
    const spostati = [...SULLA_CITTA, ...FUORI_POSTO];
    expect(new Set(spostati.map((id) => `${dopo.get(id).lat} ${dopo.get(id).lng}`)).size).toBe(spostati.length);
    for (const id of spostati) {
      const { lat, lng } = dopo.get(id);
      expect(Number(lat)).toBeGreaterThan(43.81);
      expect(Number(lat)).toBeLessThan(44.02);
      expect(Number(lng)).toBeGreaterThan(11.03);
      expect(Number(lng)).toBeLessThan(11.16);
    }
    // Solano e Capraia era a Capraia sull'Arno.
    expect(dopo.get(644)).toMatchObject({ lat: "43.941450", lng: "11.097080", nome_moderno: "Solano" });
  });

  it("non tocca un luogo già rivisto a mano e si può rieseguire senza effetti", async () => {
    await applica("022_posizione_contado_prato.sql");
    expect(await righe()).toEqual(dopo);
    await db.query("UPDATE luoghi_geo SET lat = 43.880622, lng = 11.096792 WHERE id_registrazione = 655");
    const rivista = await righe();
    await applica("022_posizione_contado_prato.sql");
    expect(await righe()).toEqual(rivista);
  });
});
