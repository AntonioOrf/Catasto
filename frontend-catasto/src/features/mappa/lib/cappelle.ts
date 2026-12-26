import type { CittaPerQuartiereMappa, LuogoMappa, ZonaMappa } from "@catasto/shared";
import type { Citta } from "./citta";
import type { Punto } from "./gonfaloni";
import { PISA } from "./pisa";
import { PISTOIA } from "./pistoia";

/**
 * Città divise in quartieri con le cappelle sotto. Nel database il quartiere
 * sta in `id_quartiere`, unico fra le città, e ogni cappella è un luogo
 * (`id_registrazione`): le somme per quartiere le dà il server.
 */
export type CittaACappelle = Extract<Citta, "pisa" | "pistoia">;

export interface QuartiereCitta {
  /** `id_quartiere`. */
  id: number;
  nome: string;
  colore: string;
  /** Primo e ultimo `id_registrazione` delle sue cappelle, consecutivi. */
  luoghi: [primo: number, ultimo: number];
  /** Dove scrivere il nome sulla carta. */
  etichetta: Punto;
}

export interface DatiCittaACappelle {
  serie: number;
  quartieri: QuartiereCitta[];
  confini: ReadonlyMap<number, Punto[]>;
  /** Tratti di confine senza una fonte che li descriva: sulla carta sono tratteggiati. */
  approssimati?: Punto[][];
  nomiLontani?: { nome: string; dove: Punto }[];
  /** Luoghi della città registrati senza quartiere. */
  senzaQuartiere: readonly number[];
  /** Cappelle che il catasto conta in un quartiere ma stavano fuori dalle mura: si mostrano a parte. */
  fuoriMura: readonly number[];
}

export const CITTA_A_CAPPELLE: Record<CittaACappelle, DatiCittaACappelle> = { pisa: PISA, pistoia: PISTOIA };
export const NOMI_CITTA_A_CAPPELLE = Object.keys(CITTA_A_CAPPELLE) as CittaACappelle[];

const TUTTI = NOMI_CITTA_A_CAPPELLE.flatMap((citta) => CITTA_A_CAPPELLE[citta].quartieri);

export const quartiereDelLuogo = (luogo: number | null): QuartiereCitta | null =>
  luogo === null ? null : (TUTTI.find(({ luoghi: [primo, ultimo] }) => luogo >= primo && luogo <= ultimo) ?? null);

export const cittaDelQuartiere = (quartiere: number | null): CittaACappelle | null =>
  NOMI_CITTA_A_CAPPELLE.find((c) => CITTA_A_CAPPELLE[c].quartieri.some((q) => q.id === quartiere)) ?? null;

/** Città a cui appartiene un luogo, anche se registrato senza quartiere. */
export const cittaDellaCappella = (luogo: number | null): CittaACappelle | null =>
  cittaDelQuartiere(quartiereDelLuogo(luogo)?.id ?? null) ??
  NOMI_CITTA_A_CAPPELLE.find((c) => luogo !== null && CITTA_A_CAPPELLE[c].senzaQuartiere.includes(luogo)) ??
  null;

export const fuoriMura = (luogo: number): boolean => NOMI_CITTA_A_CAPPELLE.some((c) => CITTA_A_CAPPELLE[c].fuoriMura.includes(luogo));

/** Una cappella fuori dalle mura con una posizione sua, non quella generica della città, resta un cerchio sulla mappa. */
export const conPosizionePropria = (l: LuogoMappa): boolean => fuoriMura(l.id) && l.certezza !== "solo_piviere";

export type QuartiereConDati = QuartiereCitta &
  ZonaMappa & {
    /** Cappelle dentro le mura, per fuochi. */
    cappelle: LuogoMappa[];
    /** Fuochi delle sue cappelle fuori dalle mura, non compresi in `fuochi`. */
    fuochi_fuori: number;
  };

const VUOTO: Omit<ZonaMappa, "id"> = {
  fuochi: 0,
  bocche: 0,
  imponibile_medio: null,
  quota_mestiere: null,
  quota_migrazione: null,
  ampiezza_media: null,
};

/** I quartieri con i dati della ricerca: quelli senza fuochi restano, a zero. `luoghi` è già ordinato per fuochi. */
export function quartieriConDati(citta: CittaACappelle, mappa: CittaPerQuartiereMappa, luoghi: LuogoMappa[]): QuartiereConDati[] {
  const dati = new Map(mappa.quartieri.map((x) => [x.id, x]));
  return CITTA_A_CAPPELLE[citta].quartieri.map((q) => {
    const suoi = luoghi.filter((l) => quartiereDelLuogo(l.id)?.id === q.id);
    return {
      ...q,
      ...VUOTO,
      ...dati.get(q.id),
      cappelle: suoi.filter((l) => !fuoriMura(l.id)),
      fuochi_fuori: suoi.filter((l) => fuoriMura(l.id)).reduce((s, l) => s + l.fuochi, 0),
    };
  });
}
