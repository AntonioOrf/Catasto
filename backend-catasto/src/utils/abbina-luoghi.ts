import type { CertezzaLuogo } from "@catasto/shared";
import { chiave, localitaChiave, nomePiviere, scomponiPopolo, type NomeScomposto } from "./nomi-luoghi.js";
import { chiavePiviere, type CentroPiviere } from "./pivieri.js";
import { distanzaKm, variantiTitolo } from "./repetti.js";
import {
  cercaChiesa,
  cercaLocalita,
  paroleSanto,
  raggruppa,
  rappresentante,
  type IndiceToponimi,
  type Punto,
  type Toponimo,
} from "./toponimi.js";

export { chiave, localitaChiave, nomePiviere, scomponiPopolo } from "./nomi-luoghi.js";

/**
 * Abbinamento automatico fra i luoghi del catasto (`db:export-luoghi`) e i
 * luoghi del Dizionario del Repetti (`repetti:luoghi`).
 *
 * Il nome del popolo ("Pop. S. Donato a Luciana") si scompone in dedicazione
 * ("S. Donato") e località ("Luciana"); i candidati del Repetti sono le voci
 * che portano quel nome (titolo o varianti, anche "LUCIANA (S. DONATO A)").
 * Il piviere del catasto fa da vincolo: si cerca la pieve nel Repetti e si
 * scartano i candidati lontani; a parità si preferisce chi ha lo stesso
 * piviere, la stessa dedicazione e coordinate note.
 *
 * Con i toponimi di `toponimi.ts` (RETORE, Wikidata) il popolo si cerca anche
 * come chiesa: il santo e la località insieme, dentro il piviere. La pieve la
 * scelgono i popoli (`pivieri.ts`), perché il solo nome porta spesso a un
 * omonimo. Il risultato è una proposta con un livello di certezza, da rivedere
 * a mano.
 */

export type Certezza = CertezzaLuogo;

/** Riga di `luoghi.csv` (solo i campi usati). */
export interface LuogoCatasto {
  id_registrazione: string;
  id_serie: string;
  nome_serie: string;
  nome_quartiere: string;
  nome_piviere: string;
  nome_popolo: string;
  fuochi: string;
  avvisi?: string;
}

/** Riga di `repetti-luoghi.csv` (solo i campi usati). */
export interface VoceRepetti {
  titolo: string;
  slug: string;
  contesto: string;
  tipo: string;
  dedicazione: string;
  piviere: string;
  comunita: string;
  giurisdizione: string;
  diocesi: string;
  lat: string;
  lng: string;
  fonte_coordinate: string;
  note: string;
}

export interface Abbinamento {
  luogo: LuogoCatasto;
  /** Nome cercato nel Repetti (località o nome completo). */
  cercato: string;
  certezza: Certezza;
  lat: number | null;
  lng: number | null;
  voce: VoceRepetti | null;
  /** Toponimo che dà le coordinate, se non vengono dalla voce del Repetti. */
  toponimo: Toponimo | null;
  /** Voce della pieve (o della città) usata come vincolo o come ripiego. */
  pieve: VoceRepetti | null;
  /** Le coordinate del ripiego sono il centro dei popoli, non la pieve. */
  centro: CentroPiviere | null;
  distanza_pieve_km: number | null;
  candidati: { voce: VoceRepetti; punteggio: number }[];
  motivo: string;
}

/** Nomi brevi delle città nel catasto e titolo corrispondente nel Repetti. */
const CITTA_ALIAS: Record<string, string> = {
  COLLE: "Colle di Val d'Elsa",
  CASTIGLIONE: "Castiglion Fiorentino",
};

/** Città della serie o del quartiere ("Città di Cortona" -> "Cortona"), vuoto per il contado. */
export function cittaDelLuogo(l: LuogoCatasto): string {
  const da = (s: string) => s.match(/^Citt[àa](?:\s+e\s+\w+)?\s+di\s+(.+)$/i)?.[1]?.trim() ?? "";
  const citta = da(l.nome_quartiere) || da(l.nome_serie) || da(l.nome_piviere) || (/^Firenze\b/.test(l.nome_serie) ? "Firenze" : "");
  return CITTA_ALIAS[chiave(citta)] ?? citta;
}

/* ------------------------------------------------------------------------ */
/* Indice del Repetti                                                        */
/* ------------------------------------------------------------------------ */

/**
 * `perNome`: titoli, varianti e popoli per chiave, anche senza spazi
 * ("CASTEL FIORENTINO" = "CASTELFIORENTINO"); `ripieghi`: il solo nome prima
 * della qualificazione ("PESCIA CITTA" -> "PESCIA"), usato solo se `perNome`
 * non trova nulla.
 */
export interface IndiceRepetti {
  perNome: Map<string, VoceRepetti[]>;
  ripieghi: Map<string, VoceRepetti[]>;
  /** Nomi senza la vocale finale ("CUTIGLIAN"), per le grafie che differiscono solo lì. */
  radici: Map<string, VoceRepetti[]>;
}

function radice(k: string): string {
  return k.length >= 6 ? k.replace(/[AEIO]$/, "") : "";
}

function haCoordinate(v: VoceRepetti): boolean {
  return v.lat !== "" && v.lng !== "";
}

function punto(v: VoceRepetti): { lat: number; lng: number } {
  return { lat: Number(v.lat), lng: Number(v.lng) };
}

function compatta(k: string): string {
  return k.replace(/ /g, "");
}

export function indicizzaRepetti(voci: VoceRepetti[]): IndiceRepetti {
  const perNome = new Map<string, VoceRepetti[]>();
  const ripieghi = new Map<string, VoceRepetti[]>();
  const radici = new Map<string, VoceRepetti[]>();
  const aggiungi = (mappa: Map<string, VoceRepetti[]>, k: string, v: VoceRepetti) => {
    if (!k) return;
    const lista = mappa.get(k) ?? [];
    if (!lista.includes(v)) lista.push(v);
    mappa.set(k, lista);
  };
  const nome = (k: string, v: VoceRepetti) => {
    aggiungi(perNome, k, v);
    aggiungi(perNome, compatta(k), v);
  };
  for (const v of voci) {
    for (const variante of variantiTitolo(v.titolo)) {
      const k = chiave(variante);
      nome(k, v);
      const ripiego = k.split(/ (?:DI|DEL|DELLA|DELLO|DEI|DE|IN|A|AL|ALLA|SUL|SULLA|CITTA) /)[0].replace(/ CITTA$/, "");
      if (ripiego !== k) {
        aggiungi(ripieghi, ripiego, v);
        aggiungi(ripieghi, compatta(ripiego), v);
      }
    }
    // "SIGNA (CASTEL DI)": anche "SIGNA", come ripiego.
    const primaDellaParentesi = v.titolo.match(/^([^(,]+?)\s*\(/)?.[1];
    if (primaDellaParentesi) aggiungi(ripieghi, chiave(primaDellaParentesi), v);
    // "CUTIGLIANO" per "Cutigliana": la radice senza vocale finale, ultimo ripiego.
    for (const variante of variantiTitolo(v.titolo)) aggiungi(radici, radice(chiave(variante)), v);
    // "SETTIMO (PIEVE DI S. GIULIANO A)": anche "S. GIULIANO A SETTIMO".
    for (const variante of variantiTitolo(v.titolo)) {
      const senzaChiesa = chiave(variante).replace(/^(?:PIEVE|BADIA|PRIORIA|CANONICA|CHIESA|ABAZIA) (?:DI|DE|DEI|A|IN) /, "");
      if (senzaChiesa !== chiave(variante)) nome(senzaChiesa, v);
    }
    // "LUCIANA" con popolo "S. Donato a Luciana": anche il nome completo del popolo.
    if (v.dedicazione && /\s(?:a|in|al|alla)\s/.test(v.dedicazione)) nome(chiave(v.dedicazione), v);
  }
  return { perNome, ripieghi, radici };
}

/** `conRipieghi`: anche le voci di ripiego quando ce n'è una con il nome esatto. */
function cerca(indice: IndiceRepetti, chiavi: string[], conRipieghi = false): VoceRepetti[] {
  const trovati = new Set(chiavi.filter(Boolean).flatMap((k) => [...(indice.perNome.get(k) ?? []), ...(indice.perNome.get(compatta(k)) ?? [])]));
  if (trovati.size > 0 && !conRipieghi) return [...trovati];
  const ripieghi = new Set(chiavi.filter(Boolean).flatMap((k) => [...(indice.ripieghi.get(k) ?? []), ...(indice.ripieghi.get(compatta(k)) ?? [])]));
  if (conRipieghi && trovati.size > 0) return [...new Set([...trovati, ...ripieghi])];
  if (ripieghi.size > 0) return [...ripieghi];
  return [...new Set(chiavi.filter(Boolean).flatMap((k) => indice.radici.get(radice(k)) ?? []))];
}

/* ------------------------------------------------------------------------ */
/* Abbinamento                                                              */
/* ------------------------------------------------------------------------ */

/** Centro di Firenze: per il contado fiorentino si scartano i candidati oltre `RAGGIO_CONTADO_KM`. */
export const FIRENZE = { lat: 43.7731, lng: 11.2558 };
export const RAGGIO_CONTADO_KM = 75;
/** Distanza massima fra un popolo e la sua pieve. */
export const RAGGIO_PIEVE_KM = 15;
/** Distanza massima fra un comune o una podesteria e l'unità superiore del catasto. */
export const RAGGIO_COMUNE_KM = 30;
/** Cappelle e contrade di una città: entro la città. */
export const RAGGIO_CITTA_KM = 4;
/** Oltre questa distanza dalla pieve un candidato non si propone nemmeno come approssimato. */
export const RAGGIO_MASSIMO_KM = 40;

const SERIE_FIRENZE = new Set(["1", "2", "7"]);
const SERIE_CONTADO_FIORENTINO = new Set(["3", "4", "5", "6"]);
/** Entro questa distanza due fonti indicano lo stesso luogo. */
const STESSO_LUOGO_KM = 1.5;
/** Voce del Repetti e chiesa più lontane di così non possono essere lo stesso popolo. */
const RAGGIO_ACCORDO_KM = 3;
/** Un popolo sta entro questa distanza dal centro del suo piviere. */
const RAGGIO_POPOLO_KM = 10;

export const contadoFiorentino = (l: Pick<LuogoCatasto, "id_serie">): boolean => SERIE_CONTADO_FIORENTINO.has(l.id_serie);

function stessaLocalita(a: string, b: string): boolean {
  if (!a || !b) return false;
  return a === b || a.includes(b) || b.includes(a);
}

/** Popoli del catasto ("Pop. S. Donato a Luciana", a volte senza "Pop."). */
const E_POPOLO = /^(?:Pop\.|Popolo\b|SS?\s?\.)/i;

function santiComuni(a: string, b: string): boolean {
  const parole = new Set(paroleSanto(a));
  return paroleSanto(b).some((p) => parole.has(p));
}

/** Stesso santo nel popolo e nella voce: nella dedicazione o nel titolo ("LUCARDO (S. LAZZARO A)"). */
function stessoSanto(dedicazione: string, v: VoceRepetti): boolean {
  return santiComuni(dedicazione, v.dedicazione) || (/\b(?:SS?\.|SAN(?:T[AOI])?\b)/i.test(v.titolo) && santiComuni(dedicazione, v.titolo));
}

/** Pieve (o unità superiore) del luogo: la voce del Repetti con coordinate che meglio la rappresenta. */
export function trovaPieve(nome: string, indice: IndiceRepetti, nelContado: boolean, serie: string[] = []): VoceRepetti | null {
  return candidatiPieve(nome, indice, nelContado, serie)[0] ?? null;
}

/** Voci con il nome della pieve e coordinate note, dalla più alla meno probabile; `conRipieghi` come in `cerca`. */
export function candidatiPieve(
  nome: string,
  indice: IndiceRepetti,
  nelContado: boolean,
  serie: string[] = [],
  conRipieghi = false,
): VoceRepetti[] {
  if (!nome) return [];
  const base = [chiave(nome), localitaChiave(nome)].filter(Boolean);
  // "GROPINA (PIEVE DI)" è indicizzata come "PIEVE DI GROPINA".
  const chiavi = [...base, ...base.flatMap((k) => ["PIEVE DI", "PIEVE A", "PIEVE IN", "PIEVE AL"].map((p) => `${p} ${k}`))];
  const candidati = cerca(indice, chiavi, conRipieghi).filter(haCoordinate);
  const voto = (v: VoceRepetti) =>
    (/pieve/i.test(v.tipo) || /\bPIEVE\b/.test(v.titolo) ? 3 : 0) +
    (/^(?:Città|Terra|Castello|Borgo)/i.test(v.tipo) ? 1 : 0) +
    (serie.some((p) => `${chiave(v.contesto)} ${chiave(v.diocesi)} ${chiave(v.titolo)}`.replace(/IA\b/g, "I").includes(p)) ? 2 : 0) +
    (v.fonte_coordinate !== "distanza" ? 1 : 0) +
    (nelContado && distanzaKm(punto(v), FIRENZE) <= RAGGIO_CONTADO_KM ? 2 : 0) -
    (v.note.includes("coordinate_incoerenti") ? 2 : 0);
  return [...candidati].sort((a, b) => voto(b) - voto(a));
}

function cercaCandidati(nomi: string[], indice: IndiceRepetti): VoceRepetti[] {
  return cerca(indice, nomi.map(chiave));
}

const PAROLE_VUOTE_SERIE = new Set(["CONTADO", "CITTA", "DI", "DEL", "DELLA", "D", "VAL", "E", "FIORENTINO", "SOTTO", "SOPRA"]);

/** Parole distintive del nome della serie ("Val di Nievole" -> NIEVOLE), per scegliere fra omonimi. */
function paroleSerie(nomeSerie: string): string[] {
  return chiave(nomeSerie)
    .split(" ")
    .filter((p) => p.length > 3 && !PAROLE_VUOTE_SERIE.has(p))
    .map((p) => p.replace(/IA$/, "I"));
}

function punteggio(
  v: VoceRepetti,
  scomposto: NomeScomposto,
  piviereLuogo: string,
  vincolo: Punto | null,
  serie: string[],
): number {
  let p = 0;
  const titoli = variantiTitolo(v.titolo).map(chiave);
  // Il titolo porta il nome del popolo o della località; altrimenti la voce lo cita soltanto.
  if (chiave(scomposto.completo) && titoli.includes(chiave(scomposto.completo))) p += 3;
  else if (scomposto.localita.some((l) => titoli.includes(chiave(l)))) p += 2;
  if (santiComuni(scomposto.dedicazione, v.dedicazione)) p += 2;
  const piviereVoce = localitaChiave(v.piviere) || chiave(v.comunita);
  if (piviereLuogo && (stessaLocalita(piviereVoce, piviereLuogo) || stessaLocalita(chiave(v.comunita), piviereLuogo))) p += 3;
  if (vincolo && haCoordinate(v) && distanzaKm(punto(v), vincolo) <= RAGGIO_PIEVE_KM) p += 2;
  const testo = `${chiave(v.contesto)} ${chiave(v.titolo)} ${chiave(v.diocesi)}`.replace(/IA\b/g, "I");
  if (serie.some((parola) => testo.includes(parola))) p += 2;
  if (haCoordinate(v)) p += v.fonte_coordinate === "distanza" ? 1 : 2;
  if (v.note.includes("coordinate_incoerenti")) p -= 2;
  return p;
}

function risultato(
  luogo: LuogoCatasto,
  cercato: string,
  certezza: Certezza,
  voce: VoceRepetti | null,
  pieve: VoceRepetti | null,
  candidati: Abbinamento["candidati"],
  motivo: string,
  centro: CentroPiviere | null = null,
): Abbinamento {
  const fonte = certezza === "solo_piviere" ? pieve : voce;
  const ripiego = certezza === "solo_piviere" && !pieve ? centro : null;
  const coordinate = fonte && haCoordinate(fonte) && certezza !== "non_trovata" ? punto(fonte) : ripiego;
  const distanza = voce && pieve && haCoordinate(voce) && haCoordinate(pieve) ? distanzaKm(punto(voce), punto(pieve)) : null;
  return {
    luogo,
    cercato,
    certezza,
    lat: coordinate?.lat ?? null,
    lng: coordinate?.lng ?? null,
    voce,
    toponimo: null,
    pieve,
    centro: ripiego,
    distanza_pieve_km: distanza,
    candidati,
    motivo,
  };
}

/** Nome della pieve di un luogo, senza prefissi. */
export function nomePieve(luogo: LuogoCatasto): string {
  const nome = nomePiviere(luogo.nome_piviere);
  // Nel contado fiorentino il "piviere di San Giovanni" è quello del battistero di Firenze.
  return contadoFiorentino(luogo) && chiave(nome) === "SAN GIOVANNI" ? "Firenze" : nome;
}

/** Fonti oltre al Repetti: toponimi georeferenziati e centri dei pivieri (`centriPivieri`). */
export interface FontiToponimi {
  toponimi: IndiceToponimi;
  centri: Map<string, CentroPiviere>;
}

/** Abbina un luogo del catasto alle voci del Repetti e, per i popoli, ai toponimi. */
export function abbinaLuogo(luogo: LuogoCatasto, indice: IndiceRepetti, fonti?: FontiToponimi): Abbinamento {
  const centro = fonti?.centri.get(chiavePiviere(luogo)) ?? null;
  const base = abbinaRepetti(luogo, indice, centro);
  return fonti && E_POPOLO.test(luogo.nome_popolo) ? localizzaPopolo(base, fonti.toponimi, centro) : base;
}

/** Abbinamento con le sole voci del Repetti; `centro`, se c'è, decide la pieve. */
function abbinaRepetti(luogo: LuogoCatasto, indice: IndiceRepetti, centro: CentroPiviere | null): Abbinamento {
  const nelContado = contadoFiorentino(luogo);
  if (SERIE_FIRENZE.has(luogo.id_serie)) {
    return risultato(luogo, "", "non_trovata", null, null, [], "gonfalone_firenze");
  }

  const citta = cittaDelLuogo(luogo);
  const serie = paroleSerie(luogo.nome_serie);
  const nomePiv = nomePieve(luogo);
  const pieve = centro ? centro.pieve : (trovaPieve(nomePiv, indice, nelContado, serie) ?? (citta ? trovaPieve(citta, indice, false) : null));
  const vincolo: Punto | null = centro ?? (pieve ? punto(pieve) : null);
  // Cappelle e contrade di una città: si cercano solo dentro la città.
  const urbano = citta !== "" && !SERIE_FIRENZE.has(luogo.id_serie) && /^(?:Cap\.|Cappella|Contr\.|Contrada|Pop\.)/i.test(luogo.nome_popolo) && /^Citt/i.test(luogo.nome_serie);
  const piviereLuogo = localitaChiave(nomePiv) || chiave(nomePiv) || chiave(citta);

  // Senza popolo il luogo è la podesteria, il comune o la città stessa.
  const nomeLuogo = luogo.nome_popolo || (citta && !nomePiv ? `Com. ${citta}` : nomePiv ? `Com. ${nomePiv}` : "");
  if (!nomeLuogo) return risultato(luogo, "", "non_trovata", null, null, [], "nome_mancante");
  const scomposto = scomponiPopolo(nomeLuogo);
  const nomi = [scomposto.completo, ...scomposto.localita];
  const cercato = scomposto.localita[0] ?? scomposto.completo;

  let candidati = cercaCandidati(nomi, indice);
  if (nelContado) {
    candidati = candidati.filter((v) => !haCoordinate(v) || distanzaKm(punto(v), FIRENZE) <= RAGGIO_CONTADO_KM);
  }
  // Vincolo della pieve: i candidati con coordinate lontani dalla pieve non sono questo popolo.
  // I comuni e le podesterie sono raggruppamenti fiscali più ampi del piviere.
  const raggio = urbano
    ? RAGGIO_CITTA_KM
    : /^(?:Com\.|Comune|Pod\.)/i.test(luogo.nome_popolo) || !luogo.nome_popolo
      ? RAGGIO_COMUNE_KM
      : RAGGIO_PIEVE_KM;
  const lontani = (v: VoceRepetti) => vincolo !== null && haCoordinate(v) && distanzaKm(punto(v), vincolo) > raggio;
  // Se tutti i candidati con coordinate sono lontani si tengono (le unità
  // fiscali del catasto non coincidono sempre con il piviere), ma senza certezza.
  const scartati = candidati.filter(lontani);
  const tuttiLontani =
    !urbano &&
    scartati.length > 0 &&
    candidati.filter(haCoordinate).every(lontani) &&
    candidati.some((v) => haCoordinate(v) && distanzaKm(punto(v), vincolo!) <= RAGGIO_MASSIMO_KM);
  candidati = tuttiLontani
    ? candidati.filter((v) => !haCoordinate(v) || distanzaKm(punto(v), vincolo!) <= RAGGIO_MASSIMO_KM)
    : candidati.filter((v) => !lontani(v));

  const valutati = candidati
    .map((voce) => ({ voce, punteggio: punteggio(voce, scomposto, piviereLuogo, vincolo, serie) }))
    .sort((a, b) => b.punteggio - a.punteggio);
  const conCoordinate = valutati.filter((c) => haCoordinate(c.voce));
  const migliore = conCoordinate[0] ?? null;
  const altri = valutati.filter((c) => c !== migliore).slice(0, 4);

  if (migliore) {
    const v = migliore.voce;
    const piviereConfermato =
      piviereLuogo !== "" &&
      (stessaLocalita(localitaChiave(v.piviere), piviereLuogo) || stessaLocalita(chiave(v.comunita), piviereLuogo));
    const vicinoPieve = vincolo !== null && distanzaKm(punto(v), vincolo) <= raggio;
    const pareggio = conCoordinate[1] && conCoordinate[1].punteggio === migliore.punteggio;
    const notaCoordinate = v.note.includes("coordinate_incoerenti");
    const confermato = piviereConfermato || vicinoPieve || (conCoordinate.length === 1 && !vincolo && !nomePiv);
    if (v.fonte_coordinate !== "distanza" && confermato && !pareggio && !notaCoordinate && !tuttiLontani) {
      const conferma = piviereConfermato ? "piviere" : vicinoPieve ? "vicino_pieve" : "unico";
      // Trovato il paese ma non la chiesa: nello stesso luogo c'erano spesso più popoli.
      if (E_POPOLO.test(luogo.nome_popolo) && scomposto.dedicazione && !stessoSanto(scomposto.dedicazione, v)) {
        return risultato(luogo, cercato, "localita", v, pieve, altri, `${conferma};${v.dedicazione ? "dedicazione_diversa" : "dedicazione_assente"}`);
      }
      return risultato(luogo, cercato, "sicura", v, pieve, altri, conferma);
    }
    const motivo = [
      v.fonte_coordinate === "distanza" ? "coordinate_da_distanza" : "",
      !confermato ? "senza_conferma_piviere" : "",
      pareggio ? "candidati_a_pari_merito" : "",
      notaCoordinate ? "coordinate_incoerenti" : "",
      tuttiLontani ? "lontano_dalla_pieve" : "",
    ]
      .filter(Boolean)
      .join(";");
    return risultato(luogo, cercato, "approssimata", v, pieve, altri, motivo);
  }

  if (pieve || centro) {
    const motivo = citta && (urbano || !nomePiv || /^(?:Terziere|Quart)/i.test(luogo.nome_piviere)) ? "citta" : valutati.length > 0 ? "candidati_senza_coordinate" : "luogo_non_nel_repetti";
    return risultato(luogo, cercato, "solo_piviere", null, pieve, altri, motivo, centro);
  }
  return risultato(luogo, cercato, "non_trovata", null, null, altri, valutati.length > 0 ? "candidati_senza_coordinate" : "luogo_non_nel_repetti");
}

/**
 * Precisa la posizione di un popolo con i toponimi: prima la chiesa (santo e
 * località insieme), poi la sola località. I toponimi si cercano soltanto
 * dentro il piviere; senza un piviere localizzato l'abbinamento non cambia.
 */
function localizzaPopolo(base: Abbinamento, toponimi: IndiceToponimi, centro: CentroPiviere | null): Abbinamento {
  const vincolo: Punto | null = centro ?? (base.pieve ? punto(base.pieve) : null);
  if (!vincolo) return base;
  const { dedicazione, localita } = scomponiPopolo(base.luogo.nome_popolo);
  // Vicariati, leghe e contadi di città sono più estesi di un piviere.
  const raggio = /^Piv/i.test(base.luogo.nome_piviere) ? RAGGIO_POPOLO_KM : RAGGIO_PIEVE_KM;
  const vicini = (punti: Toponimo[]) => raggruppa(punti.filter((p) => distanzaKm(p, vincolo) <= raggio), STESSO_LUOGO_KM);
  const voce = base.voce && haCoordinate(base.voce) ? base.voce : null;
  const daVoce = (p: Punto) => distanzaKm(p, punto(voce!));

  /** Il gruppo unico, o quello indicato dalla voce del Repetti fra più omonimi. */
  const scegli = (gruppi: Toponimo[][]): Toponimo | null => {
    const punti = gruppi.map(rappresentante);
    if (punti.length <= 1) return punti[0] ?? null;
    if (!voce) return null;
    const [primo, secondo] = punti.sort((a, b) => daVoce(a) - daVoce(b));
    return daVoce(primo) <= RAGGIO_ACCORDO_KM && daVoce(secondo) >= 2 * daVoce(primo) ? primo : null;
  };
  const con = (toponimo: Toponimo, certezza: Certezza, motivo: string): Abbinamento => {
    // La voce resta come nome e conferma solo se parla dello stesso luogo.
    const concorde = voce !== null && daVoce(toponimo) <= RAGGIO_ACCORDO_KM;
    return {
      ...base,
      certezza,
      lat: toponimo.lat,
      lng: toponimo.lng,
      toponimo,
      voce: concorde ? voce : null,
      centro: null,
      distanza_pieve_km: base.pieve ? distanzaKm(toponimo, punto(base.pieve)) : null,
      motivo: concorde ? `${motivo};repetti` : motivo,
    };
  };

  const notaConcorde =
    voce !== null &&
    voce.fonte_coordinate !== "distanza" &&
    !voce.note.includes("coordinate_incoerenti") &&
    stessoSanto(dedicazione, voce) &&
    distanzaKm(punto(voce), vincolo) <= raggio;

  const chiesa = scegli(vicini(cercaChiesa(toponimi, dedicazione, localita)));
  if (chiesa) {
    if (notaConcorde && daVoce(chiesa) > RAGGIO_ACCORDO_KM) return { ...base, certezza: "approssimata", motivo: "fonti_discordi" };
    return con(chiesa, "sicura", "chiesa_e_localita");
  }
  // Le voci del Repetti con coordinate note restano: sono già sul luogo.
  if (base.certezza === "sicura" || base.certezza === "localita" || notaConcorde) return base;
  const luogo = scegli(vicini(cercaLocalita(toponimi, localita)));
  return luogo ? con(luogo, "localita", "solo_localita") : base;
}
