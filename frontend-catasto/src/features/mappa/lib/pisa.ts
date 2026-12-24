import { CAPPELLE_FUORI_MURA_PISA, type LuogoMappa, type PisaMappa, type ZonaMappa } from "@catasto/shared";
import confini from "../data/confini-quartieri-pisa.json";
import type { Punto } from "./gonfaloni";

/**
 * I quattro quartieri di Pisa: luoghi del database e confini.
 *
 * Nel database il quartiere sta in `id_quartiere` (serie 18) e sotto ci sono le
 * cappelle, ciascuna con il suo `id_registrazione`. Le cappelle che stavano
 * fuori dalle mura si mostrano a parte.
 */
export interface QuartierePisa {
  /** `id_quartiere`. */
  id: number;
  nome: string;
  colore: string;
  /** Primo e ultimo `id_registrazione` delle sue cappelle, consecutivi. */
  luoghi: [primo: number, ultimo: number];
  /** Dove scrivere il nome sulla carta. */
  etichetta: Punto;
}

export const SERIE_PISA = 18;
/** Fuochi senza quartiere: «Città di Pisa» e «Cittadini salvatici». */
export const LUOGHI_SENZA_QUARTIERE: readonly number[] = [1751, 1755];

export const QUARTIERI_PISA: QuartierePisa[] = [
  { id: 20, nome: "Kinzica", colore: "--chart-4", luoghi: [1310, 1328], etichetta: [43.71317, 10.40075] },
  { id: 21, nome: "Ponte", colore: "--chart-1", luoghi: [1329, 1345], etichetta: [43.71947, 10.39454] },
  { id: 22, nome: "Mezzo", colore: "--chart-2", luoghi: [1346, 1365], etichetta: [43.72154, 10.40417] },
  { id: 23, nome: "Fuori Porta", colore: "--chart-3", luoghi: [1366, 1381], etichetta: [43.71704, 10.40746] },
];

export const CONFINI_PISA: ReadonlyMap<number, Punto[]> = new Map(
  confini.features.map(({ properties, geometry }) => [properties.id, geometry.coordinates[0].map(([lng, lat]): Punto => [lat, lng])]),
);

export const quartiereDelLuogo = (luogo: number | null): QuartierePisa | null =>
  luogo === null ? null : (QUARTIERI_PISA.find(({ luoghi: [primo, ultimo] }) => luogo >= primo && luogo <= ultimo) ?? null);

export const luogoDiPisa = (luogo: number | null): boolean =>
  luogo !== null && (quartiereDelLuogo(luogo) !== null || LUOGHI_SENZA_QUARTIERE.includes(luogo));

export const fuoriMura = (luogo: number): boolean => CAPPELLE_FUORI_MURA_PISA.includes(luogo);

/** Una cappella fuori dalle mura con una posizione sua, non quella generica della città, resta un cerchio sulla mappa. */
export const conPosizionePropria = (l: LuogoMappa): boolean => fuoriMura(l.id) && l.certezza !== "solo_piviere";

export type QuartiereConDati = QuartierePisa &
  ZonaMappa & {
    /** Cappelle dentro le mura, per fuochi. */
    cappelle: LuogoMappa[];
    /** Fuochi delle sue cappelle fuori dalle mura, non compresi in `fuochi`. */
    fuochi_fuori: number;
  };

const VUOTO: Omit<ZonaMappa, "id"> = {
  fuochi: 0,
  imponibile_medio: null,
  quota_mestiere: null,
  quota_migrazione: null,
  ampiezza_media: null,
};

/** I quattro quartieri con i dati della ricerca: quelli senza fuochi restano, a zero. `luoghi` è già ordinato per fuochi. */
export function quartieriConDati(pisa: PisaMappa, luoghi: LuogoMappa[]): QuartiereConDati[] {
  const dati = new Map(pisa.quartieri.map((x) => [x.id, x]));
  return QUARTIERI_PISA.map((q) => {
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
