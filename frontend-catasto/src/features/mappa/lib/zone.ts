import type { LuogoMappa, ZonaMappa } from "@catasto/shared";
import type { Citta } from "./citta";
import { dentroPoligono, type Punto } from "./gonfaloni";
import { PRATO } from "./prato";
import { SAN_MINIATO } from "./san-miniato";
import { VOLTERRA } from "./volterra";

/**
 * Città le cui zone nel database sono già luoghi (`id_registrazione`), con i
 * loro indicatori e i loro filtri: bastano i luoghi della mappa. Per
 * aggiungerne una servono i suoi dati, qui e in `citta.ts`, e i testi del pannello.
 */
export type CittaALuoghi = Extract<Citta, "volterra" | "sanMiniato" | "prato">;

export interface ZonaLuogo {
  /** `id_registrazione`; negativo se il catasto non registra la zona. */
  id: number;
  nome: string;
  colore: string;
  /** Dove scrivere il nome sulla carta. */
  etichetta: Punto;
}

export interface DatiCitta {
  tipo: "contrada" | "terziere" | "porta";
  zone: ZonaLuogo[];
  confini: ReadonlyMap<number, Punto[]>;
  /** Tratti di confine senza una fonte che li descriva: sulla carta sono tratteggiati. */
  approssimati: Punto[][];
  /** Fuochi della città registrati senza zona. */
  senzaZona?: number;
  nomiLontani?: { nome: string; dove: Punto }[];
}

export type ZonaConDati = ZonaLuogo & ZonaMappa & Pick<LuogoMappa, "filtro">;

export const CITTA_A_LUOGHI: Record<CittaALuoghi, DatiCitta> = { volterra: VOLTERRA, sanMiniato: SAN_MINIATO, prato: PRATO };
export const NOMI_CITTA_A_LUOGHI = Object.keys(CITTA_A_LUOGHI) as CittaALuoghi[];

/** `id` del motivo SVG a righe delle zone non registrate, definito in `MappaLeaflet`. */
export const RIGATURA = "zona-senza-dati";

/** Zona della città che il catasto non registra: si disegna, senza numeri. */
export const nonRegistrata = (z: Pick<ZonaLuogo, "id">): boolean => z.id < 0;

/** Città a cui appartiene un luogo, anche se registrato senza zona. */
export const cittaDelLuogo = (id: number | null): CittaALuoghi | null =>
  NOMI_CITTA_A_LUOGHI.find((c) => id !== null && (id === CITTA_A_LUOGHI[c].senzaZona || CITTA_A_LUOGHI[c].zone.some((z) => z.id === id))) ?? null;

/** Le zone con i dati della ricerca: quelle senza fuochi restano, a zero. */
export function zoneConDati(citta: CittaALuoghi, luoghi: LuogoMappa[]): ZonaConDati[] {
  return CITTA_A_LUOGHI[citta].zone.map((z) => {
    const l = luoghi.find(({ id }) => id === z.id);
    return {
      ...z,
      fuochi: l?.fuochi ?? 0,
      bocche: l?.bocche ?? 0,
      imponibile_medio: l?.imponibile_medio ?? null,
      quota_mestiere: l?.quota_mestiere ?? null,
      quota_migrazione: l?.quota_migrazione ?? null,
      ampiezza_media: l?.ampiezza_media ?? null,
      filtro: l?.filtro,
    };
  });
}

/** Luoghi del contado messi sul punto della città perché la loro posizione non si conosce. */
export const contadoSullaCitta = (citta: CittaALuoghi, luoghi: LuogoMappa[]): LuogoMappa[] =>
  luoghi.filter(
    (l) => l.certezza === "solo_piviere" && [...CITTA_A_LUOGHI[citta].confini.values()].some((confine) => dentroPoligono([l.lat, l.lng], confine)),
  );
