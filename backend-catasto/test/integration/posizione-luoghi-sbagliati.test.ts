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

/** La 016 e la 017 si provano sulle coordinate vere, quelle della 007, della 011 e della 015, in una tabella temporanea. */
describe("migrazioni 016 e 017: luoghi nel punto sbagliato", () => {
  let db: PoolConnection;
  let prima: Map<number, any>;
  let dopo: Map<number, any>;
  let finale: Map<number, any>;

  const applica = async (file: string) => {
    for (const s of await leggi(file)) await db.query(s);
  };
  const righe = async () => {
    const [r]: any = await db.query("SELECT id_registrazione AS id, lat, lng, certezza, fonte, revisionato FROM luoghi_geo");
    return new Map<number, any>(r.map((x: any) => [x.id, x]));
  };
  const diversi = (a: Map<number, any>, b: Map<number, any>) =>
    [...b].filter(([id, r]) => JSON.stringify(r) !== JSON.stringify(a.get(id))).map(([id]) => id).sort((x, y) => x - y);
  const punto = (id: number) => `${dopo.get(id).lat} ${dopo.get(id).lng}`;

  beforeAll(async () => {
    db = await pool.getConnection();
    await db.query("CREATE TEMPORARY TABLE luoghi_geo_prova LIKE luoghi_geo");
    await db.query("ALTER TABLE luoghi_geo_prova RENAME TO luoghi_geo");
    for (const f of ["007_luoghi_geo_automatici.sql", "011_luoghi_geo_popoli.sql", "015_posizione_san_miniato.sql"]) await applica(f);
    // Una riga già rivista a mano resta com'è, anche se è sul punto sbagliato.
    await db.query("UPDATE luoghi_geo SET revisionato = 1 WHERE id_registrazione = 1639");
    prima = await righe();
    await applica("016_posizione_luoghi_sbagliati.sql");
    dopo = await righe();
    await applica("017_omonimi_fuori_zona.sql");
    finale = await righe();
  });

  afterAll(async () => {
    db.destroy();
    await pool.end();
  });

  it("sposta solo i luoghi previsti, tranne quello già rivisto, e li segna come revisionati", () => {
    const cambiati = diversi(prima, dopo);
    expect(cambiati).toEqual([
      166, 300, 302, 304, 305, 307, 308, 309, 310, 311, 312, 313, 314, 315, 316, 441, 599, 600, 608, 610, 1098,
      1143, 1144, 1145, 1146, 1147, 1148, 1149, 1150, 1151, 1152, 1153, 1154, 1155, 1156, 1157, 1158, 1441,
      1442, 1443, 1444, 1445, 1446, 1447, 1448, 1491, 1605, 1629, 1630, 1636, 1637, 1638, 1639, 1640, 1691,
    ].filter((id) => id !== 1639));
    expect(cambiati.every((id) => dopo.get(id).revisionato === 1)).toBe(true);
    expect(cambiati.filter((id) => dopo.get(id).certezza === "approssimata")).toEqual([304, 315, 1157, 1158]);
  });

  it("mette i capoluoghi al loro posto", () => {
    expect([1636, 1149, 1441, 300, 599, 1629].map(punto)).toEqual([
      "43.899150 10.691580", // Pescia
      "43.698340 11.937040", // Chiusi del Casentino
      "43.059260 10.618320", // Campiglia Marittima
      "43.468900 11.146900", // Poggibonsi
      "43.786810 10.926580", // Vinci
      "43.880520 10.726120", // Borgo a Buggiano
    ]);
  });

  it("riporta gli omonimi nella loro circoscrizione e toglie dalla mappa quelli che non si trovano", () => {
    const cambiati = diversi(dopo, finale);
    expect(cambiati).toEqual([
      49, 52, 95, 129, 134, 138, 154, 171, 174, 190, 208, 256, 278, 301, 393, 439, 598, 604, 670, 722,
      766, 777, 803, 819, 828, 831, 833, 869, 903, 924, 934, 936, 947, 1000, 1022, 1056, 1057, 1060, 1061, 1073,
      1077, 1081, 1093, 1096, 1106, 1117, 1123, 1208, 1240, 1244, 1271, 1273, 1278, 1281, 1282, 1288, 1401, 1404, 1411, 1467,
      1561, 1575, 1585, 1588, 1626, 1664, 1692, 1696, 1700, 1709, 1741, 1744,
    ]);
    const con = (c: string) => cambiati.filter((id) => finale.get(id).certezza === c);
    expect(con("approssimata")).toEqual([134, 278, 722, 833, 924, 1000, 1061, 1585]);
    expect(con("solo_piviere")).toEqual([777]);
    expect(con("non_trovata")).toEqual([1081, 1208, 1709]);
    expect(con("non_trovata").every((id) => finale.get(id).lat === null && finale.get(id).lng === null)).toBe(true);
    // S. Michele a Colle è nel piviere di San Pancrazio a Cavriglia: era già al suo posto.
    expect(finale.get(440)).toEqual(prima.get(440));
  });

  it("si possono rieseguire senza effetti", async () => {
    await applica("016_posizione_luoghi_sbagliati.sql");
    await applica("017_omonimi_fuori_zona.sql");
    expect(await righe()).toEqual(finale);
  });
});
