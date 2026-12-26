/**
 * Mappa dei luoghi del catasto (/mappa): un punto per luogo
 * (`id_registrazione`), con gli aggregati dei fuochi della ricerca.
 */

export const CERTEZZE_LUOGO = ["sicura", "localita", "approssimata", "solo_piviere", "non_trovata"] as const;
export type CertezzaLuogo = (typeof CERTEZZE_LUOGO)[number];

/** Che cosa conta la mappa: i fuochi, o le persone registrate nei fuochi. */
export const MISURE_MAPPA = ["fuochi", "bocche"] as const;
export type MisuraMappa = (typeof MISURE_MAPPA)[number];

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
  /** Membri registrati nei fuochi, capofamiglia compreso; un fuoco senza membri ne aggiunge zero. */
  bocche: number;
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

/** Fuochi e indicatori di una zona di città, sommati sui suoi luoghi. */
export interface ZonaMappa {
  id: number;
  fuochi: number;
  bocche: number;
  imponibile_medio: number | null;
  quota_mestiere: number | null;
  quota_migrazione: number | null;
  ampiezza_media: number | null;
}

/**
 * Fuochi di un gonfalone di Firenze nella ricerca, sommati sulle tre serie (1427, 1428-29, 1429-30).
 * `id` è `id_piviere`: nel database il gonfalone sta lì, uguale nelle tre serie.
 */
export interface GonfaloneMappa extends ZonaMappa {
  /** Fuochi di ogni serie, nell'ordine 1427, 1428-29, 1429-30. */
  per_serie: [number, number, number];
  /** Bocche di ogni serie, nello stesso ordine. */
  bocche_per_serie: [number, number, number];
}

export interface FirenzeMappa {
  /** Tutti i fuochi della città nella ricerca, compresi quelli senza gonfalone. */
  fuochi: number;
  /** Bocche di quei fuochi. */
  bocche: number;
  senza_gonfalone: number;
  /** Luoghi (`id_registrazione`) con fuochi: sono compresi in `non_localizzati`. */
  luoghi: number;
  /** Solo i gonfaloni con almeno un fuoco nella ricerca. */
  gonfaloni: GonfaloneMappa[];
}

/**
 * Cappelle di Pisa (`id_registrazione`) che il catasto conta in un quartiere
 * ma stavano fuori dalle mura: San Marco fuor di porta, San Piero a Grado,
 * San Paolo a Ripadarno di fuori e San Giovanni del Gaetano (Kinzica),
 * San Michele degli Scalzi e San Iacopo in Orticaia (Fuori Porta).
 */
export const CAPPELLE_FUORI_MURA_PISA: readonly number[] = [1311, 1325, 1327, 1328, 1367, 1368];

/** Città divisa in quartieri, con le cappelle sotto: Pisa e Pistoia. Le singole cappelle sono in `luoghi`. */
export interface CittaPerQuartiereMappa {
  /** Tutti i fuochi della città nella ricerca: quartieri, fuori mura e senza quartiere. */
  fuochi: number;
  /** Bocche di quei fuochi. */
  bocche: number;
  /** Fuochi delle cappelle fuori dalle mura: non sono sommati ai quartieri. Zero a Pistoia. */
  fuori_mura: number;
  bocche_fuori_mura: number;
  /** Fuochi della città senza quartiere: a Pisa i cittadini salvatici e quelli registrati solo come «Città di Pisa». */
  senza_quartiere: number;
  bocche_senza_quartiere: number;
  /** Solo i quartieri con almeno un fuoco dentro le mura; `id` è `id_quartiere`. */
  quartieri: ZonaMappa[];
}

export interface MappaLuoghi {
  luoghi: LuogoMappa[];
  /** Tutti i fuochi della ricerca, localizzati e no. */
  fuochi: number;
  /** Tutte le bocche della ricerca; assente se il backend non le offre ancora. */
  bocche?: number;
  /** Fuochi della ricerca in luoghi senza coordinate; comprende la città di Firenze, che sta in `firenze`. */
  non_localizzati: { fuochi: number; bocche: number; luoghi: number };
  /** Città di Firenze per gonfalone; assente se il backend non la offre o i gonfaloni non sono ancora corretti (migrazione 012). */
  firenze?: FirenzeMappa;
  /** Città di Pisa per quartiere; assente nelle stesse condizioni di `firenze`. */
  pisa?: CittaPerQuartiereMappa;
  /** Città di Pistoia per quartiere (le quattro porte); assente se il backend non la offre. */
  pistoia?: CittaPerQuartiereMappa;
  /** false se la tabella delle coordinate manca (migrazioni 006–007 non applicate). */
  disponibile: boolean;
}
