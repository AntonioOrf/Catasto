/**
 * Mappa dei luoghi del catasto (/mappa): un punto per luogo
 * (`id_registrazione`), con gli aggregati dei fuochi della ricerca.
 */

export const CERTEZZE_LUOGO = ["sicura", "localita", "approssimata", "solo_piviere", "non_trovata"] as const;
export type CertezzaLuogo = (typeof CERTEZZE_LUOGO)[number];

export interface LuogoMappa {
  id: number;
  lat: number;
  lng: number;
  certezza: Exclude<CertezzaLuogo, "non_trovata">;
  /** Nome del luogo nel catasto (popolo, comune, piviere o città). */
  nome: string;
  piviere: string | null;
  serie: string | null;
  /** Voce del Repetti o nome attuale del luogo. */
  nome_moderno: string | null;
  fuochi: number;
  imponibile_medio: number | null;
  /** Quota dei fuochi con un mestiere indicato (0–1). */
  quota_mestiere: number;
  /** Quota dei fuochi con un'indicazione di migrazione o residenza altrove (0–1). */
  quota_migrazione: number;
  /** Membri registrati per fuoco, in media. */
  ampiezza_media: number;
  /** Filtri geografici che danno esattamente i fuochi del luogo; assente se nessuna combinazione lo isola. */
  filtro?: FiltroLuogo;
}

/** Id dei livelli che il luogo ha: gli stessi parametri della ricerca. */
export type FiltroLuogo = Partial<Record<"serie" | "quartiere" | "piviere" | "popolo", number>>;

/** Fuochi di un gonfalone di Firenze nella ricerca, sommati sulle tre serie (1427, 1428-29, 1429-30). */
export interface GonfaloneMappa {
  /** `id_piviere`: nel database il gonfalone sta lì, uguale nelle tre serie. */
  id: number;
  fuochi: number;
  /** Fuochi di ogni serie, nell'ordine 1427, 1428-29, 1429-30. */
  per_serie: [number, number, number];
  imponibile_medio: number | null;
  quota_mestiere: number | null;
  quota_migrazione: number | null;
  ampiezza_media: number | null;
}

export interface FirenzeMappa {
  /** Tutti i fuochi della città nella ricerca, compresi quelli senza gonfalone. */
  fuochi: number;
  senza_gonfalone: number;
  /** Luoghi (`id_registrazione`) con fuochi: sono compresi in `non_localizzati`. */
  luoghi: number;
  /** Solo i gonfaloni con almeno un fuoco nella ricerca. */
  gonfaloni: GonfaloneMappa[];
}

export interface MappaLuoghi {
  luoghi: LuogoMappa[];
  /** Tutti i fuochi della ricerca, localizzati e no. */
  fuochi: number;
  /** Fuochi della ricerca in luoghi senza coordinate; comprende la città di Firenze, che sta in `firenze`. */
  non_localizzati: { fuochi: number; luoghi: number };
  /** Città di Firenze per gonfalone; assente se il backend non la offre o i gonfaloni non sono ancora corretti (migrazione 012). */
  firenze?: FirenzeMappa;
  /** false se la tabella delle coordinate manca (migrazioni 006–007 non applicate). */
  disponibile: boolean;
}
