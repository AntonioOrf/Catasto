import { countConditions, type FiltroLuogo, type QueryGroup, type QueryNode } from "@catasto/shared";
import { decodeAst, encodeAst } from "../../catasto/lib/query-share";
import { SIMPLE_FILTER_PARAMS, buildParams, type SearchParams, type SimpleFilters } from "../../catasto/lib/simple-filters";
import { CITTA_A_CAPPELLE, NOMI_CITTA_A_CAPPELLE, cittaDelQuartiere, quartiereDelLuogo } from "./cappelle";
import { gonfaloneDelLuogo } from "./gonfaloni";
import { filtriDaQuery } from "./mappa";

/**
 * La ricerca della mappa viaggia nell'URL, come nella Consultazione:
 * - ricerca semplice nella query string (`/mappa?mestiere=3&serie=4`);
 * - ricerca avanzata nel fragment (`/mappa#q=…`), con la stessa codifica dei
 *   link condivisi, così non finisce nei log del server;
 * - `?luogo=<id_registrazione>` apre la scheda di un luogo e non filtra; una
 *   contrada di Volterra o un terziere di San Miniato o una porta di Prato è un luogo, e apre la città;
 * - `?gonfalone=<id_piviere>` apre Firenze con la scheda di quel gonfalone e non filtra;
 * - `?pisa=<id_quartiere>` e `?pistoia=<id_quartiere>` aprono la città con la scheda di quel quartiere e non filtrano
 *   (`quartiere` è già un filtro della ricerca).
 */

export interface RicercaMappa {
  /** Filtri della ricerca semplice, già nei nomi dei parametri dell'API. */
  filtri: Record<string, string>;
  /** AST della ricerca avanzata: se presente sostituisce i filtri. */
  ast: QueryGroup | null;
  /** Luogo da mostrare all'apertura. */
  luogo: number | null;
  /** Gonfalone di Firenze scelto (`id_piviere`). */
  gonfalone: number | null;
  /** Quartiere di Pisa o di Pistoia scelto (`id_quartiere`). */
  quartiere: number | null;
}

const LUOGO = "luogo";
const GONFALONE = "gonfalone";

const idPositivo = (params: URLSearchParams, nome: string): number | null => {
  const n = Number(params.get(nome));
  return Number.isInteger(n) && n > 0 ? n : null;
};

/** Ogni città ha il suo parametro, e accetta solo i suoi quartieri. */
const quartiereDaUrl = (params: URLSearchParams): number | null => {
  for (const citta of NOMI_CITTA_A_CAPPELLE) {
    const id = idPositivo(params, citta);
    if (CITTA_A_CAPPELLE[citta].quartieri.some((q) => q.id === id)) return id;
  }
  return null;
};

export function ricercaDaUrl(search: string, hash: string): RicercaMappa {
  const filtri = filtriDaQuery(search);
  const params = new URLSearchParams(search);
  const luogo = idPositivo(params, LUOGO);

  const encoded = new URLSearchParams(hash.replace(/^#/, "")).get("q");
  const decoded = encoded ? decodeAst(encoded) : null;
  // Un AST senza condizioni vale "tutto il catasto": come nessun AST.
  const ast = decoded && countConditions(decoded) > 0 ? decoded : null;

  return {
    filtri: ast ? {} : filtri,
    ast,
    luogo,
    // Anche il link «Luogo sulla mappa» di un fuoco di città porta al suo gonfalone.
    gonfalone: idPositivo(params, GONFALONE) ?? gonfaloneDelLuogo(luogo)?.id ?? null,
    quartiere: quartiereDaUrl(params) ?? quartiereDelLuogo(luogo)?.id ?? null,
  };
}

/** Luogo, gonfalone e quartiere si escludono: la scheda aperta è una sola. */
function conScheda(search: string, nome: string, id: number | null): string {
  const params = new URLSearchParams(search);
  for (const altro of [LUOGO, GONFALONE, ...NOMI_CITTA_A_CAPPELLE]) params.delete(altro);
  if (id !== null) params.set(nome, String(id));
  const query = params.toString();
  return query ? `?${query}` : "";
}

/** La stessa ricerca con un altro gonfalone scelto (null = nessuno). */
export const conGonfalone = (search: string, id: number | null): string => conScheda(search, GONFALONE, id);

/** La stessa ricerca con un altro quartiere scelto (null = nessuno): il parametro è il nome della sua città. */
export const conQuartiere = (search: string, id: number | null): string => {
  const citta = cittaDelQuartiere(id);
  return conScheda(search, citta ?? "", citta && id);
};

/** La stessa ricerca con la scheda di un luogo aperta (null = nessuna): ci si ritorna con «indietro». */
export const conLuogo = (search: string, id: number | null): string => conScheda(search, LUOGO, id);

/**
 * I filtri della mappa ristretti a un luogo, per la Consultazione: il numero
 * di fuochi coincide con quello della scheda. Per un gonfalone basta
 * `piviere`, il cui id è lo stesso nelle tre serie.
 */
export function filtriDelLuogo(filtri: Record<string, string>, livelli: FiltroLuogo): SimpleFilters {
  const parametri: Record<string, string> = { ...filtri };
  for (const [nome, id] of Object.entries(livelli)) parametri[nome] = String(id);
  return Object.fromEntries(
    Object.entries(SIMPLE_FILTER_PARAMS).map(([chiave, nome]) => [chiave, parametri[nome] ?? ""]),
  ) as SimpleFilters;
}

/** Come `filtriDelLuogo`, per la ricerca avanzata: le condizioni si aggiungono a quelle attive. */
export function astDelLuogo(ast: QueryGroup, livelli: FiltroLuogo): QueryGroup {
  const condizioni = Object.entries(livelli).map(
    ([field, id]): QueryNode => ({ kind: "condition", field, operator: "eq", value: String(id) }),
  );
  // Un gruppo in più solo se serve: la profondità dell'AST è limitata.
  if (ast.op === "AND" && !ast.not) return { ...ast, children: [...ast.children, ...condizioni] };
  return { kind: "group", op: "AND", children: [ast, ...condizioni] };
}

/** Link alla mappa con i fuochi della ricerca corrente (ordinamento e raccolta esclusi). */
export function urlMappa(search: SearchParams): string {
  if (search.advancedMode) {
    return countConditions(search.ast) > 0 ? `/mappa#q=${encodeAst(search.ast)}` : "/mappa";
  }
  const params = buildParams({ ...search, sortBy: undefined, sortOrder: undefined, ids: undefined });
  const query = params.toString();
  return query ? `/mappa?${query}` : "/mappa";
}

/** Link alla mappa centrata su un luogo, con la sua scheda aperta. */
export const urlLuogo = (idRegistrazione: number): string => `/mappa?${LUOGO}=${idRegistrazione}`;
