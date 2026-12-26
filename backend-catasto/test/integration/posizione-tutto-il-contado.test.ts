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

/** La 023 si prova sulle coordinate vere: tutte le migrazioni che le riempiono o le correggono, in una tabella temporanea. */
describe("migrazione 023: tutta la mappa ricontrollata", () => {
  /** Non avevano un punto loro: stavano su quello della pieve o del capoluogo. */
  const SENZA_PUNTO = [
    72, 96, 107, 117, 121, 125, 130, 132, 133, 135, 142, 143, 144, 145, 146, 147, 150, 151, 158,
    181, 186, 187, 201, 214, 217, 221, 229, 254, 258, 259, 261, 262, 270, 272, 282, 286, 291, 293,
    322, 326, 328, 336, 337, 340, 342, 347, 359, 363, 364, 390, 391, 402, 407, 425, 435, 452, 457,
    465, 475, 477, 478, 484, 488, 492, 500, 507, 508, 509, 515, 524, 531, 534, 538, 555, 570, 597,
    606, 677, 679, 689, 707, 713, 717, 732, 760, 770, 773, 812, 826, 830, 832, 840, 842, 848, 851,
    852, 854, 856, 857, 858, 859, 863, 891, 921, 922, 928, 930, 932, 952, 959, 962, 970, 994, 1003,
    1006, 1013, 1608, 1614, 1615, 1646,
  ];
  const FUORI_POSTO = [
    50, 51, 61, 64, 98, 100, 123, 131, 139, 152, 153, 192, 193, 194, 196, 218, 224, 231, 243, 247,
    265, 267, 279, 317, 319, 324, 325, 332, 350, 357, 376, 377, 381, 382, 415, 419, 422, 437, 438,
    455, 489, 510, 517, 529, 537, 547, 551, 568, 569, 572, 583, 584, 587, 588, 589, 590, 591, 592,
    593, 680, 696, 742, 758, 769, 772, 774, 775, 783, 785, 796, 820, 824, 839, 917, 940, 941, 942,
    943, 944, 964, 976, 995, 1004, 1005, 1025, 1029, 1033, 1239, 1403, 1406, 1493, 1562, 1564,
    1569, 1572, 1573, 1576, 1581, 1582, 1587, 1589, 1594, 1595, 1598, 1604, 1610, 1612, 1613, 1644,
    1657, 1671, 1679, 1697, 1698, 1699, 1701, 1708, 1731,
  ];
  const LOCALITA = [
    214, 272, 359, 381, 390, 391, 509, 606, 689, 717, 783, 785, 830, 842, 852,
  ];
  const APPROSSIMATI = [117, 132, 143, 194, 196, 221, 478, 537, 591, 713, 769, 824, 932, 994, 1029, 1033];
  /** Tavola mancante o luogo non riconoscibile sulle mappe del catasto ottocentesco. */
  const SENZA_CASTORE = [152, 291, 326, 537, 591, 696, 769, 930, 932, 1493, 1610];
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
  ];
  const attesi = [...SENZA_PUNTO, ...FUORI_POSTO].sort((a, b) => a - b);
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
  const conCertezza = (r: Map<number, any>, certezza: string) => attesi.filter((id) => r.get(id).certezza === certezza);
  const km = (a: any, b: any) =>
    Math.hypot((a.lat - b.lat) * 111.2, (a.lng - b.lng) * 111.3 * Math.cos((43.7 * Math.PI) / 180));

  beforeAll(async () => {
    db = await pool.getConnection();
    await db.query("CREATE TEMPORARY TABLE luoghi_geo_prova LIKE luoghi_geo");
    await db.query("ALTER TABLE luoghi_geo_prova RENAME TO luoghi_geo");
    for (const f of PRIMA) await applica(f);
    prima = await righe();
    await applica("023_posizione_tutto_il_contado.sql");
    dopo = await righe();
  });

  afterAll(async () => {
    db.destroy();
    await pool.end();
  });

  it("sposta solo i 238 luoghi previsti, nessuno dei quali era già rivisto", () => {
    expect(attesi).toHaveLength(238);
    expect(diversi(prima, dopo)).toEqual(attesi);
    expect(attesi.filter((id) => prima.get(id).revisionato)).toEqual([]);
    expect(conCertezza(prima, "solo_piviere")).toEqual(SENZA_PUNTO);
    for (const id of attesi) expect(dopo.get(id)).toMatchObject({ note: "rivista", revisionato: 1 });
  });

  it("dà a ogni luogo la certezza decisa nella revisione", () => {
    expect(conCertezza(dopo, "localita")).toEqual(LOCALITA);
    expect(conCertezza(dopo, "approssimata")).toEqual(APPROSSIMATI);
    expect(conCertezza(dopo, "solo_piviere")).toEqual([930]);
    expect(conCertezza(dopo, "sicura")).toHaveLength(238 - LOCALITA.length - APPROSSIMATI.length - 1);
  });

  it("dichiara nella fonte i luoghi letti su CASTORE", () => {
    expect(attesi.filter((id) => !dopo.get(id).fonte.endsWith("; CASTORE"))).toEqual(SENZA_CASTORE);
  });

  it("lascia sullo stesso punto solo le chiese dello stesso luogo", () => {
    const punti = new Map<string, number[]>();
    for (const id of attesi) {
      const punto = `${dopo.get(id).lat} ${dopo.get(id).lng}`;
      punti.set(punto, [...(punti.get(punto) ?? []), id]);
    }
    // Torri, il centro di Dicomano e Sveglia.
    expect([...punti.values()].filter((ids) => ids.length > 1)).toEqual([[194, 196], [917, 930], [1025, 1033]]);
  });

  it("riporta gli omonimi scambiati nella loro zona", () => {
    // Marcignana sta con San Miniato e Roffia, non a San Gimignano.
    expect(km(prima.get(131), dopo.get(123))).toBeGreaterThan(20);
    expect(km(dopo.get(131), dopo.get(123))).toBeLessThan(4);
    // I due S. Donato a Torri: uno a Fiesole, l'altro in Polverosa, alle porte di Firenze.
    expect(km(prima.get(547), prima.get(1017))).toBeLessThan(2);
    expect(km(dopo.get(547), dopo.get(1017))).toBeGreaterThan(10);
    expect(dopo.get(547)).toMatchObject({ lat: "43.790510", lng: "11.226140", certezza: "sicura" });
  });

  it("tiene tutti i punti dentro la Toscana del catasto", () => {
    for (const id of attesi) {
      const { lat, lng } = dopo.get(id);
      expect(Number(lat)).toBeGreaterThan(43.3);
      expect(Number(lat)).toBeLessThan(44.25);
      expect(Number(lng)).toBeGreaterThan(10.5);
      expect(Number(lng)).toBeLessThan(12);
    }
  });

  it("non tocca un luogo già rivisto a mano e si può rieseguire senza effetti", async () => {
    await applica("023_posizione_tutto_il_contado.sql");
    expect(await righe()).toEqual(dopo);
    await db.query("UPDATE luoghi_geo SET lat = ?, lng = ? WHERE id_registrazione = 131", [prima.get(131).lat, prima.get(131).lng]);
    const rivista = await righe();
    await applica("023_posizione_tutto_il_contado.sql");
    expect(await righe()).toEqual(rivista);
  });
});
