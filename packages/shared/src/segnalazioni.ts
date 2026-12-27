import type { Fuoco, PaginationInfo, Parenti } from "./index.js";

/**
 * Segnalazioni degli utenti su dati errati o mancanti.
 *
 * Il caso principale è la "segnatura della portata": un dato che il DB
 * dell'Archivio non contiene e che viene raccolto dalle segnalazioni,
 * validato dalla redazione e infine mostrato nella scheda del fuoco.
 */

export const TIPI_SEGNALAZIONE = ["dato_errato", "segnatura", "altro", "localizzazione"] as const;
export type TipoSegnalazione = (typeof TIPI_SEGNALAZIONE)[number];

/** Tipi proposti nella scheda del fuoco; `localizzazione` si segnala dalla mappa, su un luogo. */
export const TIPI_SEGNALAZIONE_FUOCO = ["dato_errato", "segnatura", "altro"] as const satisfies readonly TipoSegnalazione[];
export type TipoSegnalazioneFuoco = (typeof TIPI_SEGNALAZIONE_FUOCO)[number];

export const STATI_SEGNALAZIONE = ["nuova", "in_esame", "accettata", "respinta"] as const;
export type StatoSegnalazione = (typeof STATI_SEGNALAZIONE)[number];

export const TIPO_SEGNALAZIONE_LABELS: Record<TipoSegnalazione, string> = {
  dato_errato: "Dato errato",
  segnatura: "Segnatura della portata",
  altro: "Altro",
  localizzazione: "Localizzazione errata",
};

export const STATO_SEGNALAZIONE_LABELS: Record<StatoSegnalazione, string> = {
  nuova: "Nuova",
  in_esame: "In esame",
  accettata: "Accettata",
  respinta: "Respinta",
};

/**
 * Quasi tutte le portate stanno nel fondo Catasto dell'Archivio di Stato di
 * Firenze: il form antepone questo prefisso e chiede all'utente solo
 * volume e carta, salvo che indichi esplicitamente un altro fondo.
 */
export const SEGNATURA_PREFISSO = "ASFi, Catasto";

/** Stati ancora da decidere; gli altri due sono decisioni prese. */
export const isDaModerare = (stato: StatoSegnalazione): boolean => stato === "nuova" || stato === "in_esame";

/** Limiti di lunghezza: replicati nello schema zod del backend e negli input. */
export const SEGNALAZIONE_LIMITS = {
  campo: 64,
  valore: 500,
  note: 2000,
  email: 255,
  nota_interna: 2000,
  /** Byte dell'immagine allegata, un JPEG già ridotto dal browser. */
  immagine: 400 * 1024,
} as const;

export interface SegnalazioneInput {
  id_fuoco: number | null;
  /**
   * Luogo della mappa (`id_registrazione`): obbligatorio per `localizzazione`,
   * assente per gli altri tipi. La posizione attuale la ricava il server.
   */
  id_registrazione?: number | null;
  tipo: TipoSegnalazione;
  /** Codice del dato (vedi campi.ts). Obbligatorio per `dato_errato`. */
  campo?: string | null;
  valore_attuale?: string | null;
  valore_proposto?: string | null;
  note?: string | null;
  email: string;
  /** JPEG in base64, senza il prefisso `data:`. */
  immagine?: string | null;
  /** Honeypot: compilato solo dai bot, deve restare vuoto. */
  website?: string;
}

export interface SegnalazioneCreata {
  id: number | null;
  /** True se l'immagine allegata non è stata conservata: la segnalazione è valida lo stesso. */
  immagine_scartata: boolean;
}

export interface Segnalazione {
  id: number;
  id_fuoco: number | null;
  nome_fuoco?: string | null;
  id_registrazione: number | null;
  /** Nome del luogo (serie, piviere, popolo o gonfalone) per le segnalazioni `localizzazione`. */
  nome_luogo?: string | null;
  tipo: TipoSegnalazione;
  campo: string | null;
  valore_attuale: string | null;
  valore_proposto: string | null;
  note: string | null;
  email: string | null;
  stato: StatoSegnalazione;
  created_at: string;
}

/** Chi modera dal pannello /admin. */
export interface Redattore {
  id: number;
  nome: string;
}

/**
 * Riga dell'elenco del pannello. Le segnalazioni identiche ancora da decidere
 * stanno in una riga sola, la prima arrivata: `copie` conta le altre.
 */
export interface SegnalazioneRiga extends Segnalazione {
  copie: number;
}

export interface SegnalazioniElenco {
  data: SegnalazioneRiga[];
  pagination: PaginationInfo;
  /** Quante righe per stato, con gli stessi filtri di tipo e testo. */
  conteggi: Record<StatoSegnalazione, number>;
}

/** Una decisione presa: `redattore` è null per i vecchi link dell'email, non più in uso. */
export interface DecisioneSegnalazione {
  id: number;
  stato: StatoSegnalazione;
  origine: "pannello" | "email";
  redattore: string | null;
  created_at: string;
}

export interface SegnalazioneDettaglio extends Segnalazione {
  nota_interna: string | null;
  decisa_at: string | null;
  /** Il fuoco com'è adesso nel database, non al momento della segnalazione. */
  fuoco: Fuoco | null;
  /** La famiglia adesso, se la segnalazione la riguarda. */
  parenti: Parenti[];
  /** Solo `localizzazione`: posizione del luogo adesso sulla mappa. */
  posizione_attuale: string | null;
  /** Volume digitalizzato della segnatura proposta, se è del fondo Catasto. */
  codice_archivio_proposta: string | null;
  /** C'è un'immagine allegata: solo finché la segnalazione è da decidere. */
  immagine: boolean;
  /** Altre segnalazioni identiche ancora da decidere. */
  copie: (Pick<Segnalazione, "id" | "note" | "email" | "created_at"> & { immagine: boolean })[];
  decisioni: DecisioneSegnalazione[];
}

export interface SegnalazioneDecisione {
  stato: StatoSegnalazione;
  /** Stato letto all'apertura: se nel frattempo è cambiato la risposta è 409. */
  stato_atteso: StatoSegnalazione;
  nota_interna?: string | null;
  /** Decidendo questa, respinge anche le copie identiche ancora aperte. */
  chiudi_copie?: boolean;
}
