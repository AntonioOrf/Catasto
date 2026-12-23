import { normalizzaNome } from "./repetti.js";

/**
 * Nomi dei luoghi nel catasto: chiave di confronto fra grafie diverse e
 * scomposizione di un popolo in dedicazione della chiesa e località.
 */

const PREFISSI_POPOLO = /^(?:Pop\.|Popolo|Com\.|Comune(?: di)?|Vil\.|Villa|Cap\.|Cappella|Contr\.|Contrada)\s*/i;
const PREFISSI_PIVIERE =
  /^(?:Piv\.|Pivier[ei]|Pod\.|Podesteria|Lega|Contado|Comune|Capitanato|Vicariato|Città(?:\s+e\s+(?:contado|sobborghi|distretto|corte))?)\s*(?:di|del|della|dello|dell'|d')?\s*/i;
const PREPOSIZIONI_LUOGO = new Set([
  "a", "al", "alla", "allo", "ai", "alle", "in", "di", "da", "de'", "del", "della", "dello", "dei", "delle", "sul",
  "sulla", "sopra", "sotto", "presso", "fra", "tra", "fuori",
]);

/** Toglie numeri romani e cifre finali ("Giogoli (IV)", "Levane1") e normalizza gli apostrofi. */
function ripulisci(nome: string): string {
  return nome
    .replace(/[’‘`]/g, "'")
    .replace(/\bS\s+\./g, "S.")
    .replace(/\s*\((?:[IVX]+)\)\s*$/, "")
    .replace(/\d+\s*$/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Nomi dei santi scritti in modo diverso nel catasto e nel Repetti. */
const SANTI_EQUIVALENTI: [RegExp, string][] = [
  [/\bPIERO\b/g, "PIETRO"],
  [/\bPIERINO\b/g, "PIETRO"],
  [/\bAGNOLO\b/g, "ANGELO"],
  [/\bJACOPO\b/g, "IACOPO"],
  [/\bGIACOMO\b/g, "IACOPO"],
  [/\bNICOLO\b/g, "NICCOLO"],
  [/\bBARTOLOMEO\b|\bBARTOLO\b/g, "BARTOLOMMEO"],
  [/\bSTEFFANO\b/g, "STEFANO"],
  [/\bCRISTOFORO\b/g, "CRISTOFANO"],
  [/\bGIOVANBATISTA\b|\bGIOVANNI BATTISTA\b/g, "GIOVANNI BATISTA"],
  [/\bTOMME\b/g, "TOMMASO"],
  [/\bLORENZINO\b/g, "LORENZO"],
  [/\bLEONINO\b/g, "LEOLINO"],
  // "S. Miniato a Monte" = "S. MINIATO AL MONTE": preposizioni articolate equivalenti.
  [/ (?:AL|ALLA|ALLO|AI|ALLE|ALL) /g, " A "],
];

/** Chiave di confronto: `normalizzaNome` più le grafie equivalenti dei santi. */
export function chiave(nome: string): string {
  // Il Repetti scrive "Fojano", "Pistoja": la J vale I.
  let k = normalizzaNome(ripulisci(nome)).replace(/J/g, "I");
  for (const [re, sost] of SANTI_EQUIVALENTI) k = k.replace(re, sost);
  return k;
}

export interface NomeScomposto {
  /** Nome senza prefisso ("S. Donato a Luciana"). */
  completo: string;
  /** "S. Donato" (vuoto se il nome non comincia con un santo). */
  dedicazione: string;
  /** Località alternative ("Luciana"; "Legnone", "Bagnolo"; "Vaiana", "Lavaiano"). */
  localita: string[];
}

/**
 * "Pop. S. Donato a Legnone e Bagnolo" -> dedicazione "S. Donato",
 * località ["Legnone e Bagnolo", "Legnone", "Bagnolo"]; "Com. la Vaiana (o
 * Lavaiano)" -> località ["Vaiana", "Lavaiano"].
 */
export function scomponiPopolo(nome: string): NomeScomposto {
  const senzaPrefisso = ripulisci(nome.replace(PREFISSI_POPOLO, "").replace(/^(?:di|del|della|dello|de')\s+/i, ""));
  // "Com. la Cornia, popolo di S. Agnolo": il resto dopo la virgola descrive il popolo.
  const [principale, ...resto] = senzaPrefisso.split(/\s*,\s*/);
  // Parentesi anche non chiuse: "Com. di Gangalandi (S. Michele a Gangalandi".
  const alternative = [...principale.matchAll(/\((?:o|ossia|detto|detta)?\s*([^)]+)(?:\)|$)/gi)].map((m) => m[1].trim());
  const completo = principale.replace(/\s*\([^)]*(?:\)|$)\s*/g, " ").trim();

  let dedicazione = "";
  let luogo = completo;
  const parole = completo.split(" ");
  if (/^(?:SS?\.|San|Santa|Santo|Sant'|Santi)$/i.test(parole[0]) || /^Sant'/i.test(parole[0])) {
    const i = parole.findIndex((p, j) => j > 0 && PREPOSIZIONI_LUOGO.has(p.toLowerCase()) && p === p.toLowerCase());
    if (i > 0) {
      dedicazione = parole.slice(0, i).join(" ");
      luogo = parole.slice(i + 1).join(" ");
    } else {
      dedicazione = completo;
      luogo = "";
    }
  }
  const localita = new Set<string>();
  const aggiungi = (l: string) => {
    // Articolo iniziale staccato ("la Cornia") o apostrofato ("l'Antella"), non l'inizio del nome ("Legnone").
    const pulita = l.replace(/^(?:(?:la|il|lo|le|i|gli)\s+|l')/i, "").trim();
    if (pulita && /[A-ZÀ-Ý]/.test(pulita[0])) localita.add(pulita);
  };
  if (luogo) {
    aggiungi(luogo);
    for (const parte of luogo.split(/\s+(?:e|ed|o)\s+/)) aggiungi(parte);
    // "Monteluco a Lecchi": anche il primo nome da solo.
    const primo = luogo.split(/\s+(?:a|al|alla|in|di|presso)\s+/)[0];
    if (primo !== luogo) aggiungi(primo);
  }
  for (const a of alternative) {
    // "(S. Michele a Gangalandi)": la località del popolo fra parentesi.
    const interna = a.match(/^(?:SS?\.|San|Santa|Santo|Sant'|Santi)\s.+?\s(?:a|in|al|alla|di)\s+(.+)$/i);
    aggiungi(interna ? interna[1] : a);
  }
  for (const r of resto) {
    const ded = r.match(/popolo di\s+(.+)$/i);
    if (ded && !dedicazione) dedicazione = ded[1].trim();
  }
  return { completo, dedicazione, localita: [...localita] };
}

/** "Piv. di San Piero in Bossolo" -> "San Piero in Bossolo"; "Contado di Prato" -> "Prato". */
export function nomePiviere(nome: string): string {
  if (/^(?:Gonf\.|Gonfalone|Circonstanze|Quart\.)/i.test(nome)) return "";
  return ripulisci(nome.replace(PREFISSI_PIVIERE, "")).replace(/^(?:(?:la|il|lo)\s+|l')/i, "");
}

/** Località di un nome di pieve o popolo, senza il santo: "S. Pietro in Bossolo" -> "BOSSOLO". */
export function localitaChiave(nome: string): string {
  const { localita, dedicazione, completo } = scomponiPopolo(nome);
  return chiave(localita[0] ?? (dedicazione ? "" : completo));
}
