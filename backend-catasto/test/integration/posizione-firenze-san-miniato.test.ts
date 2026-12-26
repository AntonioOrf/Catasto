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

/** La 024 si prova sulle coordinate vere: tutte le migrazioni che le riempiono o le correggono, in una tabella temporanea. */
describe("migrazione 024: porte di Firenze e San Miniato", () => {
  const PORTE = [32, 33, 345, 545, 546, 549, 778, 779];
  const SAN_MINIATO = [
    118, 120, 122, 124, 126, 128, 129, 136, 137, 138, 140, 141, 148, 149, 155, 156, 157, 159, 160,
  ];
  /** Già rivisti prima della 024, che li porta dalla scritta della mappa alle case. */
  const GIA_RIVISTI = [129, 138];
  /** Non trovati, o già al posto giusto: Scalzi e Battistero a Firenze, Tubbiana a San Miniato. */
  const FERMI = [119, 348, 777];
  const PRIMA = [
    "007_luoghi_geo_automatici.sql",
    "011_luoghi_geo_popoli.sql",
    "015_posizione_san_miniato.sql",
    "016_posizione_luoghi_sbagliati.sql",
    "017_omonimi_fuori_zona.sql",
    "018_posizione_contado_pisa.sql",
    "019_posizione_arezzo_cortona.sql",
    "020_posizione_luoghi_senza_punto.sql",
    "021_posizione_porte_prato.sql",
    "022_posizione_contado_prato.sql",
    "023_posizione_tutto_il_contado.sql",
  ];
  const FIRENZE = { lat: 43.7731, lng: 11.256 };
  const attesi = [...PORTE, ...SAN_MINIATO].sort((a, b) => a - b);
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
  const punto = (r: any) => `${r.lat} ${r.lng}`;
  const conCertezza = (r: Map<number, any>, certezza: string) => attesi.filter((id) => r.get(id).certezza === certezza);
  const km = (a: any, b: any) =>
    Math.hypot((a.lat - b.lat) * 111.2, (a.lng - b.lng) * 111.3 * Math.cos((43.7 * Math.PI) / 180));

  beforeAll(async () => {
    db = await pool.getConnection();
    await db.query("CREATE TEMPORARY TABLE luoghi_geo_prova LIKE luoghi_geo");
    await db.query("ALTER TABLE luoghi_geo_prova RENAME TO luoghi_geo");
    for (const f of PRIMA) await applica(f);
    prima = await righe();
    await applica("024_posizione_firenze_san_miniato.sql");
    dopo = await righe();
  });

  afterAll(async () => {
    db.destroy();
    await pool.end();
  });

  it("sposta solo i 27 luoghi previsti", () => {
    const diversi = [...dopo]
      .filter(([id, r]) => JSON.stringify(r) !== JSON.stringify(prima.get(id)))
      .map(([id]) => id)
      .sort((a, b) => a - b);
    expect(diversi).toEqual(attesi);
    expect(attesi.filter((id) => prima.get(id).revisionato)).toEqual(GIA_RIVISTI);
    for (const id of attesi) {
      expect(dopo.get(id)).toMatchObject({ note: "rivista", revisionato: 1 });
      expect(dopo.get(id).fonte.endsWith("; CASTORE")).toBe(true);
    }
    for (const id of FERMI) expect(dopo.get(id)).toEqual(prima.get(id));
  });

  it("dà a ogni luogo la certezza decisa nella revisione", () => {
    expect(conCertezza(dopo, "approssimata")).toEqual([120, 545]);
    expect(conCertezza(dopo, "localita")).toEqual([32, 33, 126, 345, 546, 549, 778, 779]);
    expect(conCertezza(dopo, "sicura")).toHaveLength(attesi.length - 10);
  });

  it("toglie i popoli fuori delle mura dal punto della città e li mette ognuno alla sua porta", () => {
    expect(new Set(PORTE.map((id) => punto(prima.get(id)))).size).toBe(1);
    expect(new Set(PORTE.map((id) => punto(dopo.get(id)))).size).toBe(PORTE.length);
    for (const id of PORTE) {
      expect(km(dopo.get(id), FIRENZE)).toBeGreaterThan(0.8);
      expect(km(dopo.get(id), FIRENZE)).toBeLessThan(2);
    }
  });

  it("riporta la Badia di Santa Gonda vicino a San Miniato", () => {
    expect(km(prima.get(137), prima.get(115))).toBeGreaterThan(14);
    expect(km(dopo.get(137), dopo.get(115))).toBeLessThan(3);
  });

  it("non tocca un luogo già rivisto a mano e si può rieseguire senza effetti", async () => {
    await applica("024_posizione_firenze_san_miniato.sql");
    expect(await righe()).toEqual(dopo);
    await db.query("UPDATE luoghi_geo SET lat = ?, lng = ? WHERE id_registrazione = 137", [prima.get(137).lat, prima.get(137).lng]);
    const rivista = await righe();
    await applica("024_posizione_firenze_san_miniato.sql");
    expect(await righe()).toEqual(rivista);
  });
});
