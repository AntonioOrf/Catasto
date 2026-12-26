import { describe, expect, it } from "vitest";
import { emptyGroup, type QueryGroup } from "@catasto/shared";
import { encodeAst } from "../../catasto/lib/query-share";
import { EMPTY_SIMPLE_FILTERS, type SearchParams } from "../../catasto/lib/simple-filters";
import { astDelLuogo, conGonfalone, conLuogo, conQuartiere, filtriDelLuogo, ricercaDaUrl, urlLuogo, urlMappa } from "./ricerca";

const ast: QueryGroup = {
  kind: "group",
  op: "AND",
  children: [{ kind: "condition", field: "mestiere", operator: "eq", value: "3" }],
};

const search = (extra: Partial<SearchParams> = {}): SearchParams => ({
  ...EMPTY_SIMPLE_FILTERS,
  sortBy: "imponibile",
  sortOrder: "DESC",
  advancedMode: false,
  ast: emptyGroup("AND"),
  ...extra,
});

describe("ricercaDaUrl", () => {
  it("legge i filtri semplici e separa il luogo", () => {
    expect(ricercaDaUrl("?mestiere=3&luogo=420", "")).toEqual({ filtri: { mestiere: "3" }, ast: null, luogo: 420, gonfalone: null, quartiere: null });
  });

  it("ignora un luogo non valido", () => {
    expect(ricercaDaUrl("?luogo=abc", "").luogo).toBeNull();
    expect(ricercaDaUrl("?luogo=-4", "").luogo).toBeNull();
  });

  it("la ricerca avanzata nel fragment sostituisce i filtri", () => {
    const r = ricercaDaUrl("?mestiere=5", `#q=${encodeAst(ast)}`);
    expect(r.ast).toEqual(ast);
    expect(r.filtri).toEqual({});
  });

  it("un fragment illeggibile o un AST vuoto non diventano una ricerca", () => {
    expect(ricercaDaUrl("", "#q=%%%").ast).toBeNull();
    expect(ricercaDaUrl("?serie=2", `#q=${encodeAst(emptyGroup("AND"))}`)).toMatchObject({ ast: null, filtri: { serie: "2" } });
  });
});

describe("urlMappa", () => {
  it("ricerca semplice: solo i filtri, senza ordinamento né raccolta", () => {
    expect(urlMappa(search({ ids: "1,2" }))).toBe("/mappa");
    const url = urlMappa(search({ filterMestiere: "3", filterCreditoMMin: "10" }));
    expect(url).toBe("/mappa?mestiere=3&creditoM_min=10");
    expect(ricercaDaUrl(url.slice("/mappa".length), "").filtri).toEqual({ mestiere: "3", creditoM_min: "10" });
  });

  it("ricerca avanzata: AST nel fragment, che ricercaDaUrl rilegge", () => {
    const url = urlMappa(search({ advancedMode: true, ast }));
    expect(url.startsWith("/mappa#q=")).toBe(true);
    expect(ricercaDaUrl("", url.slice("/mappa".length)).ast).toEqual(ast);
  });

  it("ricerca avanzata vuota: tutta la mappa", () => {
    expect(urlMappa(search({ advancedMode: true }))).toBe("/mappa");
  });
});

describe("urlLuogo", () => {
  it("apre la scheda del luogo", () => {
    expect(urlLuogo(42)).toBe("/mappa?luogo=42");
    expect(ricercaDaUrl("?luogo=42", "").luogo).toBe(42);
  });
});

describe("gonfalone", () => {
  it("si legge dall'URL o dal luogo di una delle tre serie", () => {
    expect(ricercaDaUrl("?gonfalone=14&serie=1", "")).toMatchObject({ filtri: { serie: "1" }, gonfalone: 14 });
    for (const luogo of [1754, 16, 1037]) expect(ricercaDaUrl(`?luogo=${luogo}`, "").gonfalone).toBe(16);
  });

  it("scegliere o lasciare un gonfalone non tocca i filtri", () => {
    expect(conGonfalone("?mestiere=3&luogo=5", 14)).toBe("?mestiere=3&gonfalone=14");
    expect(conGonfalone("?mestiere=3&gonfalone=14", null)).toBe("?mestiere=3");
    expect(conGonfalone("?gonfalone=14", null)).toBe("");
  });

  it("il quartiere di Pisa o di Pistoia si legge dall'URL o da una sua cappella, senza toccare il filtro `quartiere`", () => {
    expect(ricercaDaUrl("?pisa=22&quartiere=3", "")).toMatchObject({ filtri: { quartiere: "3" }, quartiere: 22 });
    expect(ricercaDaUrl("?luogo=1314", "")).toMatchObject({ luogo: 1314, quartiere: 20, gonfalone: null });
    expect(conQuartiere("?mestiere=3&gonfalone=14", 22)).toBe("?mestiere=3&pisa=22");
    expect(conLuogo("?pisa=22", 1314)).toBe("?luogo=1314");
    expect(ricercaDaUrl("?pistoia=29", "").quartiere).toBe(29);
    expect(ricercaDaUrl("?luogo=1549", "").quartiere).toBe(29);
    expect(conQuartiere("?pisa=22", 29)).toBe("?pistoia=29");
    expect(conQuartiere("?mestiere=3&pistoia=29", null)).toBe("?mestiere=3");
    // Un quartiere di un'altra città non apre niente.
    expect(ricercaDaUrl("?pisa=29", "").quartiere).toBeNull();
  });

  it("la Consultazione riceve i filtri della mappa più il gonfalone", () => {
    expect(filtriDelLuogo({ mestiere: "3", creditoM_min: "10" }, { piviere: 14 })).toEqual({
      ...EMPTY_SIMPLE_FILTERS,
      filterMestiere: "3",
      filterCreditoMMin: "10",
      filterPiviere: "14",
    });
  });

  it("un luogo del contado porta tutti i suoi livelli, che vincono su quelli attivi", () => {
    expect(filtriDelLuogo({ serie: "1,2", mestiere: "3" }, { serie: 2, piviere: 40, popolo: 512 })).toEqual({
      ...EMPTY_SIMPLE_FILTERS,
      filterMestiere: "3",
      filterSerie: "2",
      filterPiviere: "40",
      filterPopolo: "512",
    });
    expect(conLuogo("?mestiere=3&gonfalone=14", 9)).toBe("?mestiere=3&luogo=9");
  });

  it("alla ricerca avanzata si aggiunge una condizione, senza cambiare il senso delle altre", () => {
    const condizione = { kind: "condition", field: "piviere", operator: "eq", value: "14" };
    expect(astDelLuogo(ast, { piviere: 14 }).children).toEqual([...ast.children, condizione]);
    const oppure: QueryGroup = { ...ast, op: "OR" };
    expect(astDelLuogo(oppure, { piviere: 14 })).toEqual({ kind: "group", op: "AND", children: [oppure, condizione] });
  });
});
