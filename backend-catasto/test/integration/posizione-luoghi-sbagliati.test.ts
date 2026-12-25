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

/** Le migrazioni dalla 016 alla 020 si provano sulle coordinate vere, quelle della 007, della 011 e della 015, in una tabella temporanea. */
describe("migrazioni dalla 016 alla 020: luoghi nel punto sbagliato o senza punto", () => {
  let db: PoolConnection;
  let prima: Map<number, any>;
  let dopo: Map<number, any>;
  let finale: Map<number, any>;
  let pisa: Map<number, any>;
  let arezzo: Map<number, any>;
  let ultimi: Map<number, any>;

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
    await applica("018_posizione_contado_pisa.sql");
    pisa = await righe();
    await applica("019_posizione_arezzo_cortona.sql");
    arezzo = await righe();
    await applica("020_posizione_luoghi_senza_punto.sql");
    ultimi = await righe();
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

  it("porta i luoghi del contado di Pisa e gli ultimi omonimi sui loro paesi", () => {
    const cambiati = diversi(finale, pisa);
    expect(cambiati).toEqual([
      320, 408, 693, 1087, 1107, 1122, 1384, 1386, 1387, 1389, 1395, 1396, 1397, 1402, 1416, 1421, 1422, 1424,
      1425, 1426, 1427, 1428, 1429, 1430, 1431, 1433, 1434, 1435, 1437, 1439, 1440, 1449, 1450, 1451, 1452,
      1453, 1454, 1455, 1456, 1457, 1458, 1459, 1460, 1461, 1462, 1463, 1464, 1465, 1466, 1468, 1469, 1470,
      1472, 1474, 1475, 1476, 1477, 1478, 1480, 1481, 1482, 1483, 1484, 1485, 1486, 1487, 1488, 1489, 1490,
      1495, 1497, 1498, 1501, 1502, 1503, 1504, 1507, 1508, 1510, 1511, 1512, 1513, 1515, 1518, 1519, 1525,
      1526, 1651, 1681, 1688, 1705, 1723,
    ]);
    expect(cambiati.every((id) => pisa.get(id).revisionato === 1)).toBe(true);
    const con = (c: string) => cambiati.filter((id) => pisa.get(id).certezza === c);
    expect(con("approssimata")).toEqual([1122, 1431, 1440, 1451, 1457, 1464, 1515, 1688]);
    expect(con("solo_piviere")).toEqual([1472]);
    expect(con("non_trovata")).toEqual([1087]);
    expect(pisa.get(1087)).toMatchObject({ lat: null, lng: null });
    // La pieve di Calci era già al suo posto: cambia solo la certezza.
    expect(pisa.get(1474)).toMatchObject({ lat: finale.get(1474).lat, lng: finale.get(1474).lng, certezza: "sicura" });
    // Marti, Comassano, Ripafratta e Vecchiano restano come sono.
    for (const id of [1417, 1506, 1516, 1520]) expect(pisa.get(id)).toEqual(finale.get(id));
  });

  it("non lascia più di due luoghi sullo stesso punto nel contado di Pisa", () => {
    const punti = new Map<string, number>();
    for (const [id, r] of pisa) {
      if (id < 1382 || id > 1526 || r.lat === null) continue;
      const p = `${r.lat} ${r.lng}`;
      punti.set(p, (punti.get(p) ?? 0) + 1);
    }
    expect(Math.max(...punti.values())).toBe(2);
  });

  it("porta i luoghi di Arezzo, Cortona e Castiglion Fiorentino sui loro paesi", () => {
    const cambiati = diversi(pisa, arezzo);
    expect(cambiati).toEqual([
      1068, 1083, 1088, 1090, 1109, 1118, 1121, 1134, 1139, 1140, 1141, 1142, 1177, 1184, 1185, 1186, 1187,
      1188, 1189, 1190, 1191, 1192, 1194, 1200, 1204, 1207, 1210, 1214, 1215, 1220, 1221, 1225, 1231, 1237,
      1252, 1253, 1262, 1264, 1267, 1283, 1286, 1291, 1292, 1294, 1303, 1308,
    ]);
    expect(cambiati.every((id) => arezzo.get(id).revisionato === 1)).toBe(true);
    const incerti = cambiati.filter((id) => arezzo.get(id).certezza !== "sicura");
    expect(incerti).toEqual([1140, 1177, 1187, 1192, 1286, 1292]);
    expect(incerti.every((id) => arezzo.get(id).certezza === "approssimata")).toBe(true);
    // Verghereto, Castel Focognano, Monte San Savino e la Badia al Pino restano come sono.
    for (const id of [1136, 1173, 1213, 1224]) expect(arezzo.get(id)).toEqual(pisa.get(id));
  });

  it("dà a ogni luogo spostato dalla 019 un punto solo suo", () => {
    const punto = (r: any) => `${r.lat} ${r.lng}`;
    const quanti = new Map<string, number>();
    for (const r of arezzo.values()) quanti.set(punto(r), (quanti.get(punto(r)) ?? 0) + 1);
    expect(diversi(pisa, arezzo).filter((id) => quanti.get(punto(arezzo.get(id))) !== 1)).toEqual([]);
  });

  it("mette sulla mappa i luoghi del contado senza punto e corregge gli ultimi fuori posto", () => {
    const cambiati = diversi(arezzo, ultimi);
    expect(cambiati).toEqual([
      938, 946, 1058, 1059, 1062, 1064, 1065, 1066, 1069, 1070, 1071, 1074, 1079, 1080, 1085, 1086,
      1089, 1091, 1094, 1099, 1103, 1104, 1111, 1114, 1115, 1116, 1119, 1125, 1126, 1131, 1133, 1135,
      1195, 1198, 1203, 1206, 1209, 1211, 1212, 1234, 1238, 1242, 1243, 1245, 1247, 1248, 1251, 1254,
      1256, 1257, 1258, 1265, 1270, 1272, 1275, 1276, 1279, 1280, 1284, 1285, 1290, 1293, 1295, 1298,
      1302, 1304, 1398, 1405, 1408, 1409, 1410, 1412, 1413, 1494, 1528, 1559, 1560, 1566, 1567, 1570,
      1571, 1577, 1579, 1580, 1583, 1586, 1590, 1591, 1599, 1601, 1619, 1623, 1628, 1631, 1634, 1635,
      1648, 1650, 1652, 1654, 1655, 1658, 1659, 1660, 1661, 1662, 1663, 1665, 1667, 1668, 1669, 1670,
      1672, 1673, 1674, 1675, 1676, 1677, 1678, 1680, 1682, 1683, 1684, 1685, 1686, 1687, 1690, 1693,
      1694, 1695, 1703, 1704, 1719, 1726, 1728, 1729, 1734, 1739, 1742, 1745,
    ]);
    expect(cambiati.every((id) => ultimi.get(id).revisionato === 1)).toBe(true);
    expect(cambiati.filter((id) => arezzo.get(id).lat !== null)).toEqual([
      1580, 1599, 1601, 1648, 1650, 1658, 1660, 1661, 1665, 1669, 1673, 1675, 1676, 1677, 1680, 1682,
      1684, 1690,
    ]);
    const incerti = cambiati.filter((id) => ultimi.get(id).certezza !== "sicura");
    expect(incerti).toEqual([
      1069, 1070, 1086, 1111, 1135, 1206, 1211, 1248, 1280, 1586, 1662, 1673, 1678, 1680, 1687, 1690,
      1719,
    ]);
    expect(incerti.every((id) => ultimi.get(id).certezza === "approssimata")).toBe(true);
    // I nomi che non si trovano restano senza punto.
    for (const id of [
      1063, 1072, 1075, 1081, 1087, 1113, 1120, 1124, 1197, 1208, 1241, 1261, 1269, 1558, 1568, 1574,
      1702, 1706, 1707, 1709,
    ]) {
      expect(ultimi.get(id)).toMatchObject({ lat: null, lng: null, certezza: "non_trovata" });
    }
  });

  it("dà a ogni luogo sistemato dalla 020 un punto solo suo", () => {
    const punto = (r: any) => `${r.lat} ${r.lng}`;
    const quanti = new Map<string, number>();
    for (const r of ultimi.values()) quanti.set(punto(r), (quanti.get(punto(r)) ?? 0) + 1);
    expect(diversi(arezzo, ultimi).filter((id) => quanti.get(punto(ultimi.get(id))) !== 1)).toEqual([]);
  });

  it("si possono rieseguire senza effetti", async () => {
    await applica("016_posizione_luoghi_sbagliati.sql");
    await applica("017_omonimi_fuori_zona.sql");
    await applica("018_posizione_contado_pisa.sql");
    await applica("019_posizione_arezzo_cortona.sql");
    await applica("020_posizione_luoghi_senza_punto.sql");
    expect(await righe()).toEqual(ultimi);
  });
});
