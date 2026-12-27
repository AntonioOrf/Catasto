import { FIELD_REGISTRY, getField } from "./fields.js";

/** Pagine contate, con il nome mostrato nel pannello. */
export const PAGINE_CONTATE: Readonly<Record<string, string>> = {
  "/": "Consultazione",
  "/mappa": "Mappa",
  "/banco": "Banco di lavoro",
  "/glossario": "Glossario",
  "/informazioni": "Informazioni",
  "/contatti": "Contatti",
};

/** `null` = un valore solo, vuoto. `provenienza` è l'unico aperto: un dominio. */
const EVENTI = {
  visita: null,
  lingua: { it: "Italiano", en: "Inglese" },
  dispositivo: { telefono: "Telefono", computer: "Computer o tablet" },
  provenienza: "dominio",
  pagina: PAGINE_CONTATE,
  ricerca: { semplice: "Semplice", avanzata: "Avanzata" },
  ricerca_vuota: null,
  filtro: { localita: "Località", ...Object.fromEntries(FIELD_REGISTRY.map((f) => [f.key, f.label])) },
  scheda: null,
  carta: null,
  esportazione: { csv: "CSV", xlsx: "Excel" },
} as const satisfies Record<string, null | "dominio" | Readonly<Record<string, string>>>;

export type EventoSito = keyof typeof EVENTI;
export interface EventoContato {
  evento: EventoSito;
  valore?: string;
}

/** Eventi accettati in un invio solo. */
export const EVENTI_MAX = 50;
/** Domini di provenienza diversi in un giorno: gli altri finiscono in «altro». */
export const PROVENIENZE_MAX = 200;
export const DIRETTO = "diretto";
export const ALTRO = "altro";

/** Unico controllo su ciò che entra nei contatori: niente testo libero, mai ciò che si è cercato. */
export function eventoAmmesso(evento: unknown, valore: unknown): evento is EventoSito {
  if (typeof evento !== "string" || typeof valore !== "string" || !Object.hasOwn(EVENTI, evento)) return false;
  const valori = EVENTI[evento as EventoSito];
  if (valori === null) return valore === "";
  if (valori === "dominio") return valore.length <= 100 && /^[a-z0-9-]+(\.[a-z0-9-]+)*$/.test(valore);
  return Object.hasOwn(valori, valore);
}

export function etichettaValore(evento: string, valore: string): string {
  if (evento === "provenienza") return valore === DIRETTO ? "Accesso diretto" : valore === ALTRO ? "Altri siti" : valore;
  const valori = Object.hasOwn(EVENTI, evento) ? EVENTI[evento as EventoSito] : null;
  return (valori as Record<string, string> | null)?.[valore] ?? getField(valore)?.label ?? valore;
}

export const PERIODI = [7, 30, 90, 365] as const;
export type Periodo = (typeof PERIODI)[number];

/** Totale del periodo scelto e di quello, lungo uguale, che lo precede. */
export interface Confronto {
  attuale: number;
  precedente: number;
}

export interface Statistiche {
  giorni: Periodo;
  /** Primo e ultimo giorno del periodo, compresi (AAAA-MM-GG). */
  dal: string;
  al: string;
  sito: {
    /** Primo giorno raccolto; null se non c'è ancora nulla. */
    raccolta_dal: string | null;
    /** La stima dei visitatori è accesa su questo sito. */
    visitatori_attivi: boolean;
    /** Solo i giorni con almeno una visita. */
    serie: { giorno: string; visite: number; visitatori: number }[];
    totali: (Confronto & { evento: string; valore: string })[];
  };
  redazione: {
    in_attesa: number;
    /** Arrivo della segnalazione in attesa da più tempo. */
    piu_vecchia: string | null;
    ricevute: Confronto;
    accettate: Confronto;
    respinte: Confronto;
    correzioni: Confronto;
    /** Ore fra arrivo e decisione, mediana delle decisioni del periodo. */
    ore_mediane: number | null;
    /** Assente per chi non è admin. */
    per_redattore?: { nome: string; decisioni: number; correzioni: number }[];
  };
}

/** Quanto è completo il catasto: `n` su `totale`. */
export interface IndicatoreDati {
  chiave: string;
  nome: string;
  n: number;
  totale: number;
}

export interface StatoSistema {
  /** Commit pubblicato, se la piattaforma lo dice. */
  versione: string | null;
  piattaforma: string;
  database: { versione: string; risposta_ms: number };
  migrazioni: {
    applicate: number;
    ultima: string | null;
    /** null = i file non sono su questo sito e non si può confrontare. */
    mancanti: string[] | null;
  };
  configurazione: { nome: string; ok: boolean; nota: string }[];
}
