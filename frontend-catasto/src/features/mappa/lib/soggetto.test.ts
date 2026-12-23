import { describe, expect, it } from "vitest";
import type { QueryGroup } from "@catasto/shared";
import { ricercaDelSoggetto } from "./soggetto";

const ast: QueryGroup = { kind: "group", op: "OR", children: [{ kind: "condition", field: "nome", operator: "contains", value: "Rossi" }] };

describe("ricerca dei fuochi di un luogo", () => {
  it("somma luogo, nome e ordine ai filtri della mappa", () => {
    const r = ricercaDelSoggetto({ filtri: { mestiere: "5" }, ast: null }, { piviere: 14 }, " Piero ", "imponibile");
    expect(r).toMatchObject({ filterMestiere: "5", filterPiviere: "14", searchPersona: "Piero", sortBy: "imponibile", sortOrder: "DESC", advancedMode: false });
  });

  it("senza un nome cercato conserva quello già nella ricerca", () => {
    expect(ricercaDelSoggetto({ filtri: { q_persona: "Bardi" }, ast: null }, { piviere: 14 }, "", "nome").searchPersona).toBe("Bardi");
  });

  it("nella ricerca avanzata il nome restringe, non allarga, un gruppo OR", () => {
    const r = ricercaDelSoggetto({ filtri: {}, ast }, { piviere: 14 }, "Piero", "nome");
    expect(r.advancedMode).toBe(true);
    expect(r.ast.op).toBe("AND");
    expect(r.ast.children).toEqual([
      ast,
      { kind: "condition", field: "piviere", operator: "eq", value: "14" },
      { kind: "condition", field: "nome", operator: "contains", value: "Piero" },
    ]);
  });
});
