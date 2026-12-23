import { FIRENZE, RAGGIO_CONTADO_KM, candidatiPieve, contadoFiorentino, nomePieve, type IndiceRepetti, type LuogoCatasto, type VoceRepetti } from "./abbina-luoghi.js";
import { chiave, scomponiPopolo } from "./nomi-luoghi.js";
import { distanzaKm } from "./repetti.js";
import { cercaChiesa, cercaLocalita, raggruppa, type IndiceToponimi, type Punto } from "./toponimi.js";

/**
 * Centro di un piviere ricavato dai suoi popoli.
 *
 * Il nome della pieve da solo non basta: "Decimo", "Sesto", "Ripoli" hanno
 * omonimi in tutta la Toscana e una pieve sbagliata trascina con sé tutti i
 * suoi popoli. Qui sono i popoli a votare: ognuno propone i punti che portano
 * il suo nome (chiesa con località, o sola località) e il centro è dove si
 * addensano più popoli diversi. Un popolo conta una volta sola, e meno se il
 * suo nome è comune.
 */
export interface CentroPiviere extends Punto {
  /** Popoli con almeno un punto entro `RAGGIO_VOTO_KM` dal centro, e popoli che potevano votare. */
  confermati: number;
  votanti: number;
  /** Voce del Repetti con il nome della pieve compatibile con il centro. */
  pieve: VoceRepetti | null;
}

/** Estensione di un piviere attorno al suo centro. */
export const RAGGIO_VOTO_KM = 8;
/** La pieve non è sempre al centro dei suoi popoli, ma ne è vicina. */
const RAGGIO_PIEVE_ESATTA_KM = 10;
const RAGGIO_PIEVE_RIPIEGO_KM = 4;
/** Servono almeno questi popoli concordi, e questa quota dei votanti. */
const MIN_CONFERMATI = 3;
const MIN_QUOTA = 0.5;
/** Il centro deve staccare di tanto la migliore alternativa lontana. */
const MIN_MARGINE = 1.4;
/** Punti dello stesso nome entro questa distanza sono lo stesso luogo. */
const STESSO_LUOGO_KM = 1.5;

const PESO_CHIESA = 2;
const PESO_LOCALITA = 1;

interface Voto extends Punto {
  peso: number;
}

/** I popoli di un piviere: la stessa unità del catasto, serie e nome (con l'eventuale numero romano). */
export function chiavePiviere(l: Pick<LuogoCatasto, "nome_serie" | "nome_piviere">): string {
  return `${l.nome_serie}|${l.nome_piviere}`;
}

function votiDelPopolo(luogo: LuogoCatasto, toponimi: IndiceToponimi, area: (p: Punto) => boolean): Voto[] {
  const { dedicazione, localita } = scomponiPopolo(luogo.nome_popolo);
  const luoghi = (punti: Punto[]) => raggruppa(punti.filter(area), STESSO_LUOGO_KM).map((g) => g[0]);
  const chiese = luoghi(cercaChiesa(toponimi, dedicazione, localita));
  const nomi = luoghi(cercaLocalita(toponimi, localita));
  // Un nome diffuso ("Campi", "Castello") vota ovunque: il suo voto vale meno.
  return [
    ...chiese.map((p) => ({ lat: p.lat, lng: p.lng, peso: PESO_CHIESA / Math.sqrt(chiese.length) })),
    ...nomi.map((p) => ({ lat: p.lat, lng: p.lng, peso: PESO_LOCALITA / Math.sqrt(nomi.length) })),
  ];
}

const migliorVoto = (voti: Voto[], c: Punto): number =>
  voti.reduce((m, v) => (v.peso > m && distanzaKm(v, c) <= RAGGIO_VOTO_KM ? v.peso : m), 0);

const punteggioCentro = (popoli: Voto[][], c: Punto): number => popoli.reduce((s, voti) => s + migliorVoto(voti, c), 0);

const mediana = (valori: number[]): number => {
  const v = [...valori].sort((a, b) => a - b);
  return (v[(v.length - 1) >> 1] + v[v.length >> 1]) / 2;
};

/** Centro votato dai popoli, o null se i voti sono pochi o divisi fra zone lontane. */
export function centroDaiVoti(popoli: Voto[][]): (Punto & { confermati: number; votanti: number; punteggio: number }) | null {
  const votanti = popoli.filter((v) => v.length > 0);
  // Candidati su una griglia di circa un chilometro: basta per un raggio di 8.
  const griglia = new Map<string, Punto>();
  for (const v of votanti.flat()) {
    const p = { lat: Math.round(v.lat * 100) / 100, lng: Math.round(v.lng * 80) / 80 };
    griglia.set(`${p.lat}|${p.lng}`, p);
  }
  const valutati = [...griglia.values()].map((p) => ({ p, punteggio: punteggioCentro(votanti, p) })).sort((a, b) => b.punteggio - a.punteggio);
  const primo = valutati[0];
  if (!primo) return null;
  const rivale = valutati.find((c) => distanzaKm(c.p, primo.p) > 2 * RAGGIO_VOTO_KM);
  if (rivale && primo.punteggio < MIN_MARGINE * rivale.punteggio) return null;

  // Il centro è la mediana dei punti dei popoli concordi, uno per popolo.
  const concordi = votanti.flatMap((voti) => {
    const vicini = voti.filter((v) => distanzaKm(v, primo.p) <= RAGGIO_VOTO_KM);
    if (vicini.length === 0) return [];
    return [vicini.reduce((m, v) => (v.peso > m.peso || (v.peso === m.peso && distanzaKm(v, primo.p) < distanzaKm(m, primo.p)) ? v : m))];
  });
  if (concordi.length < MIN_CONFERMATI || concordi.length < MIN_QUOTA * votanti.length) return null;
  return {
    lat: mediana(concordi.map((v) => v.lat)),
    lng: mediana(concordi.map((v) => v.lng)),
    confermati: concordi.length,
    votanti: votanti.length,
    punteggio: primo.punteggio,
  };
}

/** Centri dei pivieri che i loro popoli permettono di localizzare, per `chiavePiviere`. */
export function centriPivieri(luoghi: LuogoCatasto[], indice: IndiceRepetti, toponimi: IndiceToponimi): Map<string, CentroPiviere> {
  const gruppi = new Map<string, LuogoCatasto[]>();
  for (const l of luoghi) {
    // Vicariati, leghe e comuni portano il nome di un centro noto: lì non serve votare.
    if (!/^Piv/i.test(l.nome_piviere) || !l.nome_popolo || !contadoFiorentino(l)) continue;
    const k = chiavePiviere(l);
    gruppi.set(k, [...(gruppi.get(k) ?? []), l]);
  }
  const nelContado = (p: Punto) => distanzaKm(p, FIRENZE) <= RAGGIO_CONTADO_KM;
  const centri = new Map<string, CentroPiviere>();
  for (const [k, membri] of gruppi) {
    // Lo stesso popolo può comparire in più registri: un voto solo.
    const unici = [...new Map(membri.map((l) => [chiave(l.nome_popolo), l])).values()];
    const centro = centroDaiVoti(unici.map((l) => votiDelPopolo(l, toponimi, nelContado)));
    if (!centro) continue;
    const { lat, lng, confermati, votanti } = centro;
    const nome = nomePieve(membri[0]);
    const vicina = (raggio: number, conRipieghi: boolean) =>
      candidatiPieve(nome, indice, true, [], conRipieghi).find(
        (v) => distanzaKm({ lat: Number(v.lat), lng: Number(v.lng) }, centro) <= raggio,
      ) ?? null;
    // I nomi di ripiego ("DECIMO (S. CECILIA A)") valgono solo a ridosso del centro.
    const pieve = vicina(RAGGIO_PIEVE_ESATTA_KM, false) ?? vicina(RAGGIO_PIEVE_RIPIEGO_KM, true);
    centri.set(k, { lat, lng, confermati, votanti, pieve });
  }
  return centri;
}
