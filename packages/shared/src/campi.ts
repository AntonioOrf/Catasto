import type { Fuoco, PaginationInfo, Parenti } from "./index.js";
import { getField, REPORTABLE_FIELD_KEYS } from "./fields.js";
import { fieldLabelIn, type Lingua } from "./labels.js";

/**
 * Ogni dato della scheda ha un codice, usato dalle segnalazioni e dalle
 * correzioni: `nome`, `casa`... per il fuoco e `parente.3.eta` per il terzo
 * membro della famiglia. Il numero è `parenti.N_Parenti`, unico nel fuoco.
 */

export const DATI_PARENTE = ["parentela", "sesso", "eta", "stato_civile", "particolarita"] as const;
export type DatoParente = (typeof DATI_PARENTE)[number];

/** Dati della scheda che non sono campi di ricerca. */
const ALTRI_CAMPI = ["particolarita_fuoco", "componenti"] as const;

const ETICHETTE: Record<DatoParente | (typeof ALTRI_CAMPI)[number], Record<Lingua, string>> = {
  particolarita_fuoco: { it: "Particolarità del fuoco", en: "Household particularity" },
  componenti: { it: "Composizione della famiglia", en: "Family composition" },
  parentela: { it: "Parentela", en: "Relationship" },
  sesso: { it: "Sesso", en: "Sex" },
  eta: { it: "Età", en: "Age" },
  stato_civile: { it: "Stato civile", en: "Marital status" },
  particolarita: { it: "Particolarità", en: "Particularity" },
};
const MEMBRO: Record<Lingua, string> = { it: "Membro", en: "Member" };

const PROPRIETA_PARENTE: Record<DatoParente, keyof Parenti> = {
  parentela: "parentela_desc",
  sesso: "sesso",
  eta: "eta",
  stato_civile: "stato_civile",
  particolarita: "particolarita",
};

/** Chiavi del FIELD_REGISTRY che nel Fuoco hanno un nome diverso. */
const PROPRIETA_FUOCO: Partial<Record<string, keyof Fuoco>> = { rapporto: "rapporto_mestiere" };

/** I dati segnalabili del fuoco; la segnatura della portata ha un tipo di segnalazione suo. */
export const CAMPI_SEGNALABILI_FUOCO: readonly string[] = [
  ...REPORTABLE_FIELD_KEYS.filter((k) => !getField(k)?.editorial),
  ...ALTRI_CAMPI,
];

export const campoParente = (n: number, dato: DatoParente): string => `parente.${n}.${dato}`;

export function leggiCampoParente(campo: string): { n: number; dato: DatoParente } | null {
  const [, n, dato] = /^parente\.([1-9]\d?)\.([a-z_]+)$/.exec(campo) ?? [];
  return n && (DATI_PARENTE as readonly string[]).includes(dato) ? { n: Number(n), dato: dato as DatoParente } : null;
}

export const isCampoSegnalabile = (campo: string): boolean =>
  CAMPI_SEGNALABILI_FUOCO.includes(campo) || REPORTABLE_FIELD_KEYS.includes(campo) || leggiCampoParente(campo) !== null;

export function etichettaCampo(campo: string, lingua: Lingua = "it"): string {
  const parente = leggiCampoParente(campo);
  if (parente) return `${MEMBRO[lingua]} ${parente.n}: ${ETICHETTE[parente.dato][lingua].toLowerCase()}`;
  return ETICHETTE[campo as keyof typeof ETICHETTE]?.[lingua] ?? fieldLabelIn(campo, lingua);
}

/** Volume e foglio si scrivono sempre «v. 64» e «c. 12»: la sigla è fissa, il valore è solo il numero. */
const SIGLE: Partial<Record<string, string>> = { volume: "v.", foglio: "c." };
export const siglaCampo = (campo: string | null): string | null => (campo && SIGLE[campo]) || null;

/** Il valore come va mostrato, con la sigla se è un numero; le proposte vecchie possono averla già. */
export const conSigla = (campo: string | null, valore: string): string => {
  const sigla = siglaCampo(campo);
  return sigla && /^\d/.test(valore) ? `${sigla} ${valore}` : valore;
};

export const soloCifre = (testo: string): string => testo.replace(/\D/g, "");

/** Etichetta del dato senza il numero del membro. */
export const etichettaDato = (dato: DatoParente, lingua: Lingua = "it"): string => ETICHETTE[dato][lingua];

/** Valore mostrato sulla scheda per un campo; "" se manca. */
export function valoreCampo(fuoco: Fuoco | null, campo: string, parenti: readonly Parenti[] = []): string {
  const parente = leggiCampoParente(campo);
  const raw = parente
    ? parenti.find((p) => p.n === parente.n)?.[PROPRIETA_PARENTE[parente.dato]]
    : campo === "componenti"
      ? parenti.length
      : (fuoco as Record<string, unknown> | null)?.[PROPRIETA_FUOCO[campo] ?? campo];
  return raw === null || raw === undefined || raw === "" ? "" : String(raw);
}

/* ---------- Correzioni della redazione ---------- */

export type TipoCorreggibile = "testo" | "intero" | "voce";

/**
 * Dati che la redazione può cambiare. Serie, quartiere, piviere e popolo
 * mancano perché dipendono dal luogo del fuoco; la segnatura della portata si
 * pubblica accettando una segnalazione.
 */
export const CAMPI_CORREGGIBILI = {
  nome: "testo",
  volume: "intero",
  foglio: "intero",
  fortune: "intero",
  credito: "intero",
  credito_m: "intero",
  deduzioni: "intero",
  imponibile: "intero",
  mestiere: "voce",
  rapporto: "voce",
  bestiame: "voce",
  immigrazione: "voce",
  casa: "voce",
  particolarita_fuoco: "voce",
} as const satisfies Record<string, TipoCorreggibile>;
export type CampoCorreggibile = keyof typeof CAMPI_CORREGGIBILI;

export const TIPO_DATO_PARENTE = {
  parentela: "voce",
  sesso: "voce",
  eta: "intero",
  stato_civile: "voce",
  particolarita: "voce",
} as const satisfies Record<DatoParente, TipoCorreggibile>;

export type Grezzo = string | number | null;

export function tipoCorreggibile(campo: string): TipoCorreggibile | null {
  const parente = leggiCampoParente(campo);
  if (parente) return TIPO_DATO_PARENTE[parente.dato];
  return Object.hasOwn(CAMPI_CORREGGIBILI, campo) ? CAMPI_CORREGGIBILI[campo as CampoCorreggibile] : null;
}

/** Nome della lista di voci di un campo: il dato, senza il numero del membro. */
export const listaDelCampo = (campo: string): string => {
  const parente = leggiCampoParente(campo);
  return parente ? `parente.${parente.dato}` : campo;
};

export interface VoceLista {
  id: number;
  label: string;
}

export interface ModificaDato {
  id: number;
  campo: string;
  prima: Grezzo;
  dopo: Grezzo;
  motivo: string | null;
  /** Null per le correzioni fatte dal sito stesso con una migrazione. */
  redattore: string | null;
  /** Segnalazione da cui nasce; null se il redattore ha modificato di sua iniziativa. */
  id_segnalazione: number | null;
  created_at: string;
}

/** Una modifica nell'elenco della redazione, con le etichette al posto dei codici. */
export interface ModificaRiga extends Omit<ModificaDato, "prima" | "dopo"> {
  id_fuoco: number;
  nome_fuoco: string;
  prima: string | null;
  dopo: string | null;
}

export interface ModificheElenco {
  data: ModificaRiga[];
  pagination: PaginationInfo;
}

/** Un fuoco come sta nel database: codici e non etichette. */
export interface FuocoCorreggibile {
  id: number;
  nome: string;
  valori: Record<string, Grezzo>;
  /** Numeri dei membri, nell'ordine della fonte. */
  membri: number[];
  liste: Record<string, VoceLista[]>;
  storico: ModificaDato[];
}

export interface CorrezioneInput {
  /** `prima` è il valore letto all'apertura: se è cambiato la risposta è 409 e non si scrive nulla. */
  modifiche: { campo: string; prima: Grezzo; dopo: Grezzo }[];
  motivo: string;
  /** Segnalazione da cui nasce la correzione. */
  id_segnalazione?: number | null;
}

export const MOTIVO_MAX = 500;
