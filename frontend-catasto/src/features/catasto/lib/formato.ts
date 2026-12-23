import { LOCALES, getLang, type Lang } from "../../../i18n/language";
import { translate } from "../../../i18n/messages";
import { formatoMessages as messages } from "./formato.messages";

/**
 * Formati di visualizzazione dei dati del fuoco. I dati assenti restano
 * assenti: null e undefined non diventano 0, e 0 resta un valore reale.
 * Numeri e testi seguono la lingua attiva ("1.234" in italiano, "1,234" in inglese).
 */

const numberFormats: Partial<Record<Lang, Intl.NumberFormat>> = {};
const numberFormat = (lang: Lang) => (numberFormats[lang] ??= new Intl.NumberFormat(LOCALES[lang]));

/** Etichetta del dato mancante nella lingua data. */
export const nonIndicato = (lang: Lang = getLang()) => translate(messages, "notStated", undefined, lang);

/** Etichetta italiana del dato mancante (compatibilità): nella UI usare `nonIndicato()`. */
export const NON_INDICATO = messages.it.notStated;

const assente = (value: unknown): value is null | undefined => value === null || value === undefined;

/** Stesso formato ovunque: prima la sintesi usava il locale del browser e il dettaglio nessuno. */
export const fiorini = (value: number | null | undefined, lang: Lang = getLang()) =>
  assente(value)
    ? nonIndicato(lang)
    : translate(messages, "florins", { n: numberFormat(lang).format(value) }, lang);

/**
 * Codici della fonte che valgono un'età approssimata (ACRH 7458, colonna A1).
 * Gli altri due, 89 = meno di un anno e 79 = non dichiarata, sono già 0 e NULL
 * nel database (migrazione 014).
 */
const ETA_APPROSSIMATE = { 81: "age81", 91: "age91", 99: "age99" } as const;

/** Età del parente: 0 è un bambino sotto l'anno, non un dato mancante. */
export const eta = (value: number | null | undefined, lang: Lang = getLang()): string => {
  if (assente(value)) return "-";
  if (value === 0) return translate(messages, "ageUnderOne", undefined, lang);
  const codice = ETA_APPROSSIMATE[value as keyof typeof ETA_APPROSSIMATE];
  return codice ? translate(messages, codice, undefined, lang) : String(value);
};

/** Piviere e popolo, solo le parti presenti. Stringa vuota se mancano entrambi. */
export const piviereEPopolo = (piviere?: string | null, popolo?: string | null) =>
  [piviere, popolo].filter((part) => part && part.trim()).join(" » ");

/** Solo la cifra (la parola "fiorini" la mette chi impagina); null se il dato manca. */
export const cifra = (value: number | null | undefined, lang: Lang = getLang()): string | null =>
  assente(value) ? null : numberFormat(lang).format(value);
