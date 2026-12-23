import type { FirenzeMappa, GonfaloneMappa } from "@catasto/shared";

/**
 * I 16 gonfaloni di Firenze: nomi, quartieri, luoghi del database e confini.
 *
 * Nel database il gonfalone sta in `id_piviere`, uguale nelle tre serie (1427,
 * 1428-29, 1429-30); ogni serie ha il suo `id_registrazione`. I codici sono
 * quelli del codice delle località pubblicato con la fonte.
 *
 * I confini stanno in un file a parte e sono facoltativi: senza, restano il
 * simbolo di Firenze, l'elenco e le schede.
 */

export type Quartiere = "santo_spirito" | "santa_croce" | "santa_maria_novella" | "san_giovanni";
export type Punto = [lat: number, lng: number];

export interface Gonfalone {
  /** `id_piviere`. */
  id: number;
  codice: number;
  nome: string;
  quartiere: Quartiere;
  /** `id_registrazione` nelle serie 1, 2 e 7. */
  luoghi: [number, number, number];
  /** Dove scrivere il nome sulla carta. */
  etichetta: Punto;
}

export const QUARTIERI: Quartiere[] = ["santo_spirito", "santa_croce", "santa_maria_novella", "san_giovanni"];

export const NOME_QUARTIERE: Record<Quartiere, string> = {
  santo_spirito: "Santo Spirito",
  santa_croce: "Santa Croce",
  santa_maria_novella: "Santa Maria Novella",
  san_giovanni: "San Giovanni",
};

/** Colori tradizionali dei quartieri (azzurro, rosso, verde); il bianco di Santo Spirito diventa ocra per leggersi sulla carta. */
export const COLORE_QUARTIERE: Record<Quartiere, string> = {
  santo_spirito: "--chart-5",
  santa_croce: "--chart-1",
  santa_maria_novella: "--chart-7",
  san_giovanni: "--chart-3",
};

const g = (
  id: number,
  codice: number,
  nome: string,
  quartiere: Quartiere,
  luoghi: [number, number, number],
  etichetta: Punto,
): Gonfalone => ({ id, codice, nome, quartiere, luoghi, etichetta });

export const GONFALONI: Gonfalone[] = [
  g(16, 11, "Scala", "santo_spirito", [1754, 16, 1037], [43.76459, 11.25451]),
  g(1, 12, "Nicchio", "santo_spirito", [1, 17, 1038], [43.76729, 11.25005]),
  g(2, 13, "Ferza", "santo_spirito", [2, 18, 1039], [43.76356, 11.24582]),
  g(3, 14, "Drago verde", "santo_spirito", [3, 19, 1040], [43.76859, 11.24245]),
  g(4, 21, "Carro", "santa_croce", [4, 20, 1041], [43.76886, 11.25512]),
  g(5, 22, "Bue", "santa_croce", [5, 21, 1042], [43.76939, 11.26676]),
  g(6, 23, "Lion nero", "santa_croce", [6, 22, 1043], [43.76827, 11.2608]),
  g(7, 24, "Ruote", "santa_croce", [7, 23, 1044], [43.77067, 11.26652]),
  g(8, 31, "Vipera", "santa_maria_novella", [8, 24, 1045], [43.76952, 11.25315]),
  g(9, 32, "Unicorno", "santa_maria_novella", [9, 25, 1046], [43.77497, 11.24377]),
  g(10, 33, "Lion rosso", "santa_maria_novella", [10, 26, 1047], [43.77162, 11.24959]),
  g(11, 34, "Lion bianco", "santa_maria_novella", [11, 27, 1048], [43.77727, 11.2476]),
  g(12, 41, "Lion d’oro", "san_giovanni", [12, 28, 1049], [43.77973, 11.25491]),
  g(13, 42, "Drago", "san_giovanni", [13, 29, 1050], [43.77877, 11.25864]),
  g(14, 43, "Chiavi", "san_giovanni", [14, 30, 1051], [43.77362, 11.26679]),
  g(15, 44, "Vaio", "san_giovanni", [15, 31, 1052], [43.77782, 11.26164]),
];

const PER_ID = new Map(GONFALONI.map((x) => [x.id, x]));
const PER_LUOGO = new Map(GONFALONI.flatMap((x) => x.luoghi.map((l) => [l, x] as const)));

export const gonfalone = (id: number | null): Gonfalone | null => (id === null ? null : (PER_ID.get(id) ?? null));
export const gonfaloneDelLuogo = (luogo: number | null): Gonfalone | null =>
  luogo === null ? null : (PER_LUOGO.get(luogo) ?? null);

/* ---------- confini ---------- */

interface FileConfini {
  features: { properties: { codice: number }; geometry: { coordinates: [number, number][][] } }[];
}

const file = import.meta.glob<FileConfini>("../data/confini-gonfaloni.json", { eager: true, import: "default" });

/** Poligono di ogni gonfalone (`id_piviere`); vuoto se il file dei confini non c'è. */
export const CONFINI: ReadonlyMap<number, Punto[]> = new Map(
  Object.values(file).flatMap((f) =>
    f.features.flatMap(({ properties, geometry }) => {
      const trovato = GONFALONI.find((x) => x.codice === properties.codice);
      return trovato ? [[trovato.id, geometry.coordinates[0].map(([lng, lat]): Punto => [lat, lng])] as const] : [];
    }),
  ),
);

/** Dove scrivere il nome dei quartieri quando la città è ancora piccola. */
export const ETICHETTA_QUARTIERE: Record<Quartiere, Punto> = {
  santo_spirito: [43.7652, 11.2472],
  santa_croce: [43.7692, 11.2625],
  santa_maria_novella: [43.7748, 11.2438],
  san_giovanni: [43.7772, 11.2598],
};

/** Centro della città (simbolo) e riquadro delle mura. */
export const CENTRO_FIRENZE: Punto = [43.7712, 11.2546];
export const RIQUADRO_FIRENZE: [Punto, Punto] = [
  [43.7596, 11.2362],
  [43.7852, 11.2722],
];
/** Da questo zoom il simbolo lascia il posto ai gonfaloni. */
export const ZOOM_FIRENZE = 13;

export function dentroPoligono([lat, lng]: Punto, poligono: Punto[]): boolean {
  let dentro = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const [a, b] = poligono[i];
    const [c, d] = poligono[j];
    if (a > lat !== c > lat && lng < ((d - b) * (lat - a)) / (c - a) + b) dentro = !dentro;
  }
  return dentro;
}

export const dentroFirenze = (p: Punto): boolean => [...CONFINI.values()].some((poligono) => dentroPoligono(p, poligono));

/** Tratti di confine fra quartieri diversi o verso l'esterno: si disegnano più spessi. */
export function confiniQuartieri(confini: ReadonlyMap<number, Punto[]> = CONFINI): [Punto, Punto][] {
  const tratti = new Map<string, { tratto: [Punto, Punto]; quartieri: Set<string>; volte: number }>();
  for (const [id, poligono] of confini) {
    const quartiere = PER_ID.get(id)?.quartiere ?? "";
    for (let i = 1; i < poligono.length; i++) {
      const [a, b] = [poligono[i - 1], poligono[i]];
      const chiave = [a.join(), b.join()].sort().join("|");
      const t = tratti.get(chiave) ?? { tratto: [a, b], quartieri: new Set<string>(), volte: 0 };
      t.quartieri.add(quartiere);
      t.volte++;
      tratti.set(chiave, t);
    }
  }
  return [...tratti.values()].filter((t) => t.volte === 1 || t.quartieri.size > 1).map((t) => t.tratto);
}

/* ---------- dati ---------- */

const VUOTO: Omit<GonfaloneMappa, "id"> = {
  fuochi: 0,
  per_serie: [0, 0, 0],
  imponibile_medio: null,
  quota_mestiere: null,
  quota_migrazione: null,
  ampiezza_media: null,
};

export type GonfaloneConDati = Gonfalone & Omit<GonfaloneMappa, "id">;

/** Tutti e 16 i gonfaloni con i dati della ricerca: quelli senza fuochi restano, a zero. */
export function gonfaloniConDati(firenze: FirenzeMappa): GonfaloneConDati[] {
  const dati = new Map(firenze.gonfaloni.map((x) => [x.id, x]));
  return GONFALONI.map((x) => ({ ...x, ...VUOTO, ...dati.get(x.id) }));
}
