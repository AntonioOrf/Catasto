import type { LuogoMappa, ZonaMappa } from "@catasto/shared";
import confini from "../data/confini-contrade-volterra.json";
import type { Punto } from "./gonfaloni";

/**
 * Le otto contrade di Volterra. Nel database ciascuna è già un luogo
 * (`id_registrazione`, serie 32), con i suoi indicatori e i suoi filtri:
 * bastano i luoghi della mappa.
 */
export interface ContradaVolterra {
  /** `id_registrazione`. */
  id: number;
  nome: string;
  colore: string;
  /** Dove scrivere il nome sulla carta. */
  etichetta: Punto;
}

/** Fuochi registrati come «Città di Volterra», senza contrada. */
export const LUOGO_SENZA_CONTRADA = 1752;

export const CONTRADE_VOLTERRA: ContradaVolterra[] = [
  { id: 1712, nome: "Piazza", colore: "--chart-2", etichetta: [43.4012, 10.8605] },
  { id: 1711, nome: "Sant'Agnolo", colore: "--chart-1", etichetta: [43.4055, 10.8612] },
  { id: 1710, nome: "Porta a Selci", colore: "--chart-3", etichetta: [43.40085, 10.8652] },
  { id: 1713, nome: "Borgo Santa Maria", colore: "--chart-4", etichetta: [43.4028, 10.8576] },
  { id: 1716, nome: "San Giusto", colore: "--chart-7", etichetta: [43.4136, 10.8488] },
  { id: 1714, nome: "Santo Stefano", colore: "--chart-5", etichetta: [43.4051, 10.8538] },
  { id: 1717, nome: "Montebradoni", colore: "--chart-8", etichetta: [43.4172, 10.8531] },
  { id: 1715, nome: "Prato Marzio", colore: "--chart-6", etichetta: [43.409, 10.8508] },
];

const inPunti = (linea: number[][]): Punto[] => linea.map(([lng, lat]): Punto => [lat, lng]);

export const CONFINI_VOLTERRA: ReadonlyMap<number, Punto[]> = new Map(
  confini.features.map(({ properties, geometry }) => [properties.id, inPunti(geometry.coordinates[0])]),
);

/** Tratti di confine senza una fonte che li descriva: sulla carta sono tratteggiati. */
export const CONFINI_APPROSSIMATI_VOLTERRA: Punto[][] = confini.approssimati.map(inPunti);

export const contradaDelLuogo = (luogo: number | null): ContradaVolterra | null => CONTRADE_VOLTERRA.find(({ id }) => id === luogo) ?? null;

export const luogoDiVolterra = (luogo: number | null): boolean => luogo === LUOGO_SENZA_CONTRADA || contradaDelLuogo(luogo) !== null;

export type ContradaConDati = ContradaVolterra & ZonaMappa & Pick<LuogoMappa, "filtro">;

/** Le contrade con i dati della ricerca: quelle senza fuochi restano, a zero. */
export function contradeConDati(luoghi: LuogoMappa[]): ContradaConDati[] {
  return CONTRADE_VOLTERRA.map((c) => {
    const l = luoghi.find(({ id }) => id === c.id);
    return {
      ...c,
      fuochi: l?.fuochi ?? 0,
      imponibile_medio: l?.imponibile_medio ?? null,
      quota_mestiere: l?.quota_mestiere ?? null,
      quota_migrazione: l?.quota_migrazione ?? null,
      ampiezza_media: l?.ampiezza_media ?? null,
      filtro: l?.filtro,
    };
  });
}
