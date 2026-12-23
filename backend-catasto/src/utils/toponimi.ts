import { formatCsvRow, parseCsv } from "./csv.js";
import { chiave } from "./nomi-luoghi.js";
import { distanzaKm } from "./repetti.js";

/**
 * Toponimi georeferenziati usati per localizzare i popoli chiesa per chiesa:
 * RETORE, il Repertorio Toponomastico Regionale della Regione Toscana (CC BY),
 * e gli edifici di culto di Wikidata (CC0). Il CSV lo prepara
 * `toponimi:punti`; qui ci sono lettura, coordinate e ricerca per nome.
 */

export interface Punto {
  lat: number;
  lng: number;
}

export interface Toponimo extends Punto {
  nome: string;
  fonte: string;
  /** Edificio di culto secondo la fonte (codice 1005 di RETORE, Wikidata). */
  chiesa: boolean;
}

const COLONNE_PUNTI = ["nome", "lat", "lng", "fonte", "chiesa"] as const;

export function scriviToponimi(toponimi: Toponimo[]): string {
  const righe = toponimi.map((t) => formatCsvRow([t.nome, t.lat.toFixed(6), t.lng.toFixed(6), t.fonte, t.chiesa ? "1" : "0"]));
  return `${[formatCsvRow([...COLONNE_PUNTI]), ...righe].join("\n")}\n`;
}

export function leggiToponimi(csv: string): Toponimo[] {
  const [intestazione, ...righe] = parseCsv(csv);
  if (COLONNE_PUNTI.some((c, i) => intestazione?.[i] !== c)) throw new Error(`CSV dei toponimi: attese le colonne ${COLONNE_PUNTI.join(", ")}`);
  return righe.map(([nome, lat, lng, fonte, chiesa]) => ({ nome, lat: Number(lat), lng: Number(lng), fonte, chiesa: chiesa === "1" }));
}

/* ------------------------------------------------------------------------ */
/* Coordinate                                                                */
/* ------------------------------------------------------------------------ */

const RAD = Math.PI / 180;

/** Da coordinate cartesiane geocentriche (dopo il cambio di datum) a WGS84. */
function geocentricheAWgs84(x: number, y: number, z: number): Punto {
  const a = 6378137;
  const e2 = 0.00669437999014;
  const p = Math.hypot(x, y);
  let lat = Math.atan2(z, p * (1 - e2));
  for (let i = 0; i < 5; i++) {
    const n = a / Math.sqrt(1 - e2 * Math.sin(lat) ** 2);
    lat = Math.atan2(z + e2 * n * Math.sin(lat), p);
  }
  return { lat: lat / RAD, lng: Math.atan2(y, x) / RAD };
}

/**
 * Gauss-Boaga fuso ovest (EPSG:3003, il sistema di RETORE) -> WGS84:
 * proiezione inversa sull'ellissoide internazionale e trasformazione a sette
 * parametri per l'Italia peninsulare. Errore di qualche metro, molto sotto
 * l'incertezza dei toponimi.
 */
export function gaussBoagaAWgs84(est: number, nord: number): Punto {
  const a = 6378388;
  const f = 1 / 297;
  const k0 = 0.9996;
  const e2 = f * (2 - f);
  const ep2 = e2 / (1 - e2);
  const mu = nord / k0 / (a * (1 - e2 / 4 - (3 * e2 ** 2) / 64 - (5 * e2 ** 3) / 256));
  const e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
  const fi =
    mu +
    ((3 * e1) / 2 - (27 * e1 ** 3) / 32) * Math.sin(2 * mu) +
    ((21 * e1 ** 2) / 16 - (55 * e1 ** 4) / 32) * Math.sin(4 * mu) +
    ((151 * e1 ** 3) / 96) * Math.sin(6 * mu);
  const [sin, cos, tan] = [Math.sin(fi), Math.cos(fi), Math.tan(fi)];
  const c = ep2 * cos ** 2;
  const t = tan ** 2;
  const n = a / Math.sqrt(1 - e2 * sin ** 2);
  const r = (a * (1 - e2)) / (1 - e2 * sin ** 2) ** 1.5;
  const d = (est - 1_500_000) / (n * k0);
  const lat =
    fi -
    ((n * tan) / r) *
      (d ** 2 / 2 -
        ((5 + 3 * t + 10 * c - 4 * c ** 2 - 9 * ep2) * d ** 4) / 24 +
        ((61 + 90 * t + 298 * c + 45 * t ** 2 - 252 * ep2 - 3 * c ** 2) * d ** 6) / 720);
  const lng =
    9 * RAD +
    (d - ((1 + 2 * t + c) * d ** 3) / 6 + ((5 - 2 * c + 28 * t - 3 * c ** 2 + 8 * ep2 + 24 * t ** 2) * d ** 5) / 120) / cos;

  const n1 = a / Math.sqrt(1 - e2 * Math.sin(lat) ** 2);
  const x = n1 * Math.cos(lat) * Math.cos(lng);
  const y = n1 * Math.cos(lat) * Math.sin(lng);
  const z = n1 * (1 - e2) * Math.sin(lat);
  // Monte Mario -> WGS84 (EPSG:1660): traslazioni in m, rotazioni in secondi, scala in ppm.
  const s = RAD / 3600;
  const [tx, ty, tz, rx, ry, rz, m] = [-104.1, -49.1, -9.9, 0.971 * s, -2.917 * s, 0.714 * s, 1 - 11.68e-6];
  return geocentricheAWgs84(tx + m * (x - rz * y + ry * z), ty + m * (rz * x + y - rx * z), tz + m * (-ry * x + rx * y + z));
}

/* ------------------------------------------------------------------------ */
/* Ricerca per nome                                                          */
/* ------------------------------------------------------------------------ */

/** Parole che non fanno parte del nome della località ("Pieve di S. Donato a Luciana"). */
const PREFISSI = /^(?:LA|IL|LO|LE|L|I|GLI|CASTELLO DI|VILLA DI|VILLA|PIEVE DI|PIEVE A|BADIA A|BADIA DI|BORGO DI|BORGO A) /;
const EDIFICIO_SACRO = /\b(?:SAN|SANTI|CHIESA|PIEVE|BADIA|ABBAZIA|CANONICA|PRIORIA)\b/;

interface ToponimoSacro {
  punto: Toponimo;
  parole: Set<string>;
  compatto: string;
}

export interface IndiceToponimi {
  /** Nome senza spazi né prefissi -> toponimi. */
  perNome: Map<string, Toponimo[]>;
  /** Parola del santo -> toponimi di chiese o che ne portano il nome. */
  perSanto: Map<string, ToponimoSacro[]>;
}

const compatta = (k: string): string => k.replace(/ /g, "");

/** Parole che identificano il santo: "S. Maria e S. Lucia" -> MARIA, LUCIA. */
export function paroleSanto(dedicazione: string): string[] {
  return chiave(dedicazione)
    .split(" ")
    .map((p) => (p === "GIO" ? "GIOVANNI" : p === "ANGELO" ? "MICHELE" : p))
    .filter((p) => p.length > 3 && p !== "SANTI" && p !== "BATISTA" && p !== "EVANGELISTA");
}

export function indicizzaToponimi(toponimi: Toponimo[]): IndiceToponimi {
  const indice: IndiceToponimi = { perNome: new Map(), perSanto: new Map() };
  const aggiungi = <T>(mappa: Map<string, T[]>, k: string, v: T) => {
    const lista = mappa.get(k);
    if (lista) lista.push(v);
    else mappa.set(k, [v]);
  };
  for (const punto of toponimi) {
    const k = chiave(punto.nome);
    if (!k) continue;
    const nomi = new Set([compatta(k), compatta(k.replace(PREFISSI, ""))]);
    for (const n of nomi) aggiungi(indice.perNome, n, punto);
    if (punto.chiesa || EDIFICIO_SACRO.test(k)) {
      const parole = new Set(paroleSanto(punto.nome));
      const sacro = { punto, parole, compatto: compatta(k) };
      for (const p of parole) aggiungi(indice.perSanto, p, sacro);
    }
  }
  return indice;
}

/** Toponimi che portano il nome di una delle località. */
export function cercaLocalita(indice: IndiceToponimi, localita: string[]): Toponimo[] {
  const chiavi = new Set(localita.map((l) => compatta(chiave(l))).filter((k) => k.length > 3));
  return [...new Set([...chiavi].flatMap((k) => indice.perNome.get(k) ?? []))];
}

/** Toponimi con il santo e la località del popolo ("S. Donato a Luciana"). */
export function cercaChiesa(indice: IndiceToponimi, dedicazione: string, localita: string[]): Toponimo[] {
  const chiavi = localita.map((l) => compatta(chiave(l))).filter((k) => k.length > 4);
  if (chiavi.length === 0) return [];
  const trovati = paroleSanto(dedicazione).flatMap((p) => indice.perSanto.get(p) ?? []);
  return [...new Set(trovati.filter((t) => chiavi.some((k) => t.compatto.includes(k))).map((t) => t.punto))];
}

/** Chiese con quel santo, senza guardare la località. */
export function cercaSanto(indice: IndiceToponimi, dedicazione: string): Toponimo[] {
  return [...new Set(paroleSanto(dedicazione).flatMap((p) => indice.perSanto.get(p) ?? []).map((t) => t.punto))];
}

/** Raggruppa i punti entro `raggioKm` dal primo del gruppo; i gruppi più numerosi per primi. */
export function raggruppa<T extends Punto>(punti: T[], raggioKm: number): T[][] {
  const gruppi: T[][] = [];
  for (const p of punti) {
    const gruppo = gruppi.find((g) => distanzaKm(g[0], p) <= raggioKm);
    if (gruppo) gruppo.push(p);
    else gruppi.push([p]);
  }
  return gruppi.sort((a, b) => b.length - a.length);
}

/** Punto che rappresenta il gruppo: un edificio di culto se c'è, altrimenti il più centrale. */
export function rappresentante(gruppo: Toponimo[]): Toponimo {
  const chiese = gruppo.filter((p) => p.chiesa);
  const scelti = chiese.length > 0 ? chiese : gruppo;
  const somma = (p: Toponimo) => scelti.reduce((s, q) => s + distanzaKm(p, q), 0);
  return scelti.reduce((m, p) => (somma(p) < somma(m) ? p : m));
}
