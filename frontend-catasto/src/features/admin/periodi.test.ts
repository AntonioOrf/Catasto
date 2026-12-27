import { describe, expect, it } from "vitest";
import type { Statistiche } from "@catasto/shared";
import { confrontabile, durata, quota, raggruppa, variazione } from "./periodi";

describe("raggruppa", () => {
  it("fino a 31 giorni mostra ogni giorno, anche quelli senza visite", () => {
    const g = raggruppa([{ giorno: "2026-03-02", n: 5 }], "2026-02-27", "2026-03-05");
    expect(g.map((x) => x.n)).toEqual([0, 0, 0, 5, 0, 0, 0]);
    expect(g[0].etichetta).toBe("27 feb");
  });

  it("oltre passa a settimane e poi a mesi senza perdere visite", () => {
    const serie = [{ giorno: "2026-01-01", n: 1 }, { giorno: "2026-03-31", n: 2 }];
    const settimane = raggruppa(serie, "2026-01-01", "2026-03-31");
    expect(settimane).toHaveLength(13);
    expect(settimane.reduce((s, x) => s + x.n, 0)).toBe(3);
    expect(raggruppa(serie, "2025-04-01", "2026-03-31")).toHaveLength(12);
  });
});

it.each([
  [60961, 60976, ">99,9%"],
  [60976, 60976, "100%"],
  [1, 60976, "<0,1%"],
  [0, 60976, "0%"],
  [1, 3, "33,3%"],
  [0, 0, "—"],
])("quota di %s su %s: %s", (n, totale, testo) => {
  expect(quota(n, totale)).toBe(testo);
});

it("la variazione manca se prima non c'era nulla", () => {
  expect(variazione({ attuale: 15, precedente: 10 })).toBe("+50%");
  expect(variazione({ attuale: 5, precedente: 10 })).toBe("-50%");
  expect(variazione({ attuale: 5, precedente: 0 })).toBeNull();
});

it("confronta solo se la raccolta copre tutto il periodo precedente", () => {
  const con = (raccolta_dal: string | null) => ({ giorni: 7, dal: "2026-12-21", sito: { raccolta_dal } }) as Statistiche;
  expect(confrontabile(con("2026-12-14"))).toBe(true);
  expect(confrontabile(con("2026-12-15"))).toBe(false);
  expect(confrontabile(con(null))).toBe(false);
});

it.each([[0.3, "meno di un'ora"], [1, "1 ora"], [47, "47 ore"], [72, "3 giorni"]])("%s ore: %s", (ore, testo) => {
  expect(durata(ore)).toBe(testo);
});
