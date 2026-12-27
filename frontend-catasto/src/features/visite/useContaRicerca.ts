import { useEffect } from "react";
import { isGroup, type QueryNode } from "@catasto/shared";
import { SIMPLE_FILTER_PARAMS, type SearchParams, type SimpleFilterKey } from "../catasto/lib/simple-filters";
import { conta } from "./conta";

/** Chi scrive un nome produce una ricerca a ogni pausa: conta solo quella su cui ci si ferma. */
export const FERMA_MS = 2000;
let ultima = "";

const campiAst = (nodo: QueryNode): string[] => (isGroup(nodo) ? nodo.children.flatMap(campiAst) : [nodo.field]);

/** Parametro della ricerca semplice → campo di FIELD_REGISTRY: `imponibile_min` → `imponibile`. */
const campoDi = (chiave: SimpleFilterKey): string => {
  const parametro = SIMPLE_FILTER_PARAMS[chiave];
  if (parametro === "q_persona") return "nome";
  if (parametro === "q_localita") return "localita";
  return parametro.replace(/_(min|max)$/, "").replace("creditoM", "credito_m");
};

/** I campi usati da una ricerca, mai i valori. Vuoto = nessun filtro. */
export function campiUsati(search: SearchParams): string[] {
  const campi = search.advancedMode
    ? campiAst(search.ast)
    : (Object.keys(SIMPLE_FILTER_PARAMS) as SimpleFilterKey[]).filter((k) => search[k]).map(campoDi);
  return [...new Set(campi)];
}

/** Conta la ricerca mostrata; `totale` è undefined finché i risultati non sono i suoi. */
export function useContaRicerca(search: SearchParams, totale: number | undefined): void {
  useEffect(() => {
    if (totale === undefined || search.ids) return;
    const campi = campiUsati(search);
    // Ordinare o cambiare pagina non è una ricerca nuova.
    const chiave = JSON.stringify(search.advancedMode ? search.ast : { ...search, ast: null, sortBy: null, sortOrder: null });
    if (campi.length === 0 || chiave === ultima) return;
    const attesa = setTimeout(() => {
      ultima = chiave;
      conta("ricerca", search.advancedMode ? "avanzata" : "semplice");
      if (totale === 0) conta("ricerca_vuota");
      campi.forEach((c) => conta("filtro", c));
    }, FERMA_MS);
    return () => clearTimeout(attesa);
  }, [search, totale]);
}
