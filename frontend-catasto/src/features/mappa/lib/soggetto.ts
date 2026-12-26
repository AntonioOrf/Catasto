import { emptyGroup, type FiltroLuogo } from "@catasto/shared";
import { DEFAULT_SORT_BY, type SearchParams } from "../../catasto/lib/simple-filters";
import { astDelLuogo, filtriDelLuogo, type RicercaMappa } from "./ricerca";

/** Ciò di cui si vedono i fuochi: un luogo, un gonfalone di Firenze, un quartiere di Pisa o di Pistoia, una contrada di Volterra, un terziere di San Miniato o una porta di Prato. */
export interface Soggetto {
  tipo: "luogo" | "gonfalone" | "quartiere" | "contrada" | "terziere" | "porta";
  id: number;
  nome: string;
  fuochi: number;
  /** Filtri che ne danno esattamente i fuochi; assente se non si possono isolare. */
  livelli?: FiltroLuogo;
}

export type OrdineElenco = "nome" | "imponibile";

/** I fuochi del soggetto come ricerca del sito: stessi filtri della mappa, più il luogo e il nome cercato. */
export function ricercaDelSoggetto(
  { filtri, ast }: Pick<RicercaMappa, "filtri" | "ast">,
  livelli: FiltroLuogo,
  nome: string,
  ordine: OrdineElenco,
): SearchParams {
  const base = filtriDelLuogo(filtri, livelli);
  const cercato = nome.trim();
  const conLuogo = ast ? astDelLuogo(ast, livelli) : emptyGroup("AND");
  return {
    ...base,
    searchPersona: cercato || base.searchPersona,
    sortBy: ordine === "nome" ? DEFAULT_SORT_BY : ordine,
    sortOrder: ordine === "nome" ? "ASC" : "DESC",
    advancedMode: ast !== null,
    ast:
      ast && cercato
        ? { ...conLuogo, children: [...conLuogo.children, { kind: "condition", field: "nome", operator: "contains", value: cercato }] }
        : conLuogo,
  };
}
