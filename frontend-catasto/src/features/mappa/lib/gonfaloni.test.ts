import { describe, expect, it } from "vitest";
import { CONFINI, GONFALONI, QUARTIERI, confiniQuartieri, dentroPoligono, gonfaloneDelLuogo, gonfaloniConDati, type Punto } from "./gonfaloni";

describe("gonfaloni", () => {
  it("sono 16, quattro per quartiere, con id e luoghi tutti diversi", () => {
    for (const q of QUARTIERI) expect(GONFALONI.filter((g) => g.quartiere === q)).toHaveLength(4);
    expect(new Set(GONFALONI.map((g) => g.id)).size).toBe(16);
    expect(new Set(GONFALONI.flatMap((g) => g.luoghi)).size).toBe(48);
  });

  it("Drago (San Giovanni) e Drago verde (Santo Spirito) restano distinti", () => {
    expect(gonfaloneDelLuogo(13)?.nome).toBe("Drago");
    expect(gonfaloneDelLuogo(3)?.nome).toBe("Drago verde");
  });

  it("chi non ha fuochi nella ricerca resta, a zero", () => {
    const tutti = gonfaloniConDati({ fuochi: 0, bocche: 0, senza_gonfalone: 0, luoghi: 0, gonfaloni: [] });
    expect(tutti).toHaveLength(16);
    expect(tutti.every((g) => g.fuochi === 0 && g.bocche === 0 && g.imponibile_medio === null)).toBe(true);
  });

  // Il file dei confini è facoltativo: se c'è, deve essere completo.
  it.runIf(CONFINI.size > 0)("ogni nome cade dentro il suo confine", () => {
    expect(CONFINI.size).toBe(16);
    for (const g of GONFALONI) expect(dentroPoligono(g.etichetta, CONFINI.get(g.id) ?? []), g.nome).toBe(true);
  });

  it("il confine fra due gonfaloni dello stesso quartiere non è un confine di quartiere", () => {
    const q = (x: number): Punto[] => [[0, x], [1, x], [1, x + 1], [0, x + 1], [0, x]];
    // 16 e 1: Santo Spirito; 4: Santa Croce.
    expect(confiniQuartieri(new Map([[16, q(0)], [1, q(1)]]))).toHaveLength(6);
    expect(confiniQuartieri(new Map([[16, q(0)], [4, q(1)]]))).toHaveLength(7);
  });
});
