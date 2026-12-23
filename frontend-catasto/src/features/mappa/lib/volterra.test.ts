import { describe, expect, it } from "vitest";
import type { LuogoMappa } from "@catasto/shared";
import { CITTA } from "./citta";
import { dentroPoligono, type Punto } from "./gonfaloni";
import { CONFINI_APPROSSIMATI_VOLTERRA, CONFINI_VOLTERRA, CONTRADE_VOLTERRA, contradaDelLuogo, contradeConDati, luogoDiVolterra } from "./volterra";

describe("contrade di Volterra", () => {
  it("ogni contrada ha un confine chiuso, con il suo nome dentro e tutto nel riquadro della città", () => {
    expect(CONFINI_VOLTERRA.size).toBe(8);
    const [[sud, ovest], [nord, est]] = CITTA.volterra.riquadro;
    for (const c of CONTRADE_VOLTERRA) {
      const confine = CONFINI_VOLTERRA.get(c.id)!;
      expect(confine[0], c.nome).toEqual(confine.at(-1));
      expect(dentroPoligono(c.etichetta, confine), c.nome).toBe(true);
      expect(confine.every(([lat, lng]) => lat > sud && lat < nord && lng > ovest && lng < est), c.nome).toBe(true);
    }
  });

  // Posizione attuale (OpenStreetMap), contrada secondo Ircani Menichini 2007.
  const LUOGHI: [nome: string, contrada: string, dove: Punto][] = [
    ["Il Duomo", "Piazza", [43.40177, 10.85863]],
    ["Il Palazzo dei Priori", "Piazza", [43.40205, 10.8594]],
    ["San Michele Arcangelo", "Sant'Agnolo", [43.40262, 10.86145]],
    ["L'oratorio di Sant'Antonio Abate", "Sant'Agnolo", [43.4014, 10.86274]],
    ["San Pietro in Selci", "Porta a Selci", [43.40072, 10.8655]],
    ["Sant'Agostino", "Porta a Selci", [43.40126, 10.86346]],
    ["San Cristoforo", "Borgo Santa Maria", [43.40286, 10.8575]],
    ["San Francesco", "Santo Stefano", [43.40435, 10.8558]],
    ["La chiesa in rovina di Santo Stefano", "Santo Stefano", [43.40548, 10.85349]],
    ["Santa Chiara", "Prato Marzio", [43.4075, 10.8515]],
    ["L'attuale chiesa di San Giusto", "Prato Marzio", [43.4108, 10.8504]],
  ];
  it.each(LUOGHI)("%s cade in %s, e solo lì", (_nome, contrada, dove) => {
    expect(CONTRADE_VOLTERRA.filter((c) => dentroPoligono(dove, CONFINI_VOLTERRA.get(c.id)!)).map((c) => c.nome)).toEqual([contrada]);
  });

  it("i tratti approssimati seguono i confini", () => {
    const vertici = new Set([...CONFINI_VOLTERRA.values()].flat().map(String));
    expect(CONFINI_APPROSSIMATI_VOLTERRA.length).toBeGreaterThan(0);
    expect(CONFINI_APPROSSIMATI_VOLTERRA.flat().every((p) => vertici.has(String(p)))).toBe(true);
  });

  it("riconosce i luoghi della città, anche senza contrada", () => {
    expect(contradaDelLuogo(1716)?.nome).toBe("San Giusto");
    expect(contradaDelLuogo(1752)).toBeNull();
    expect([1709, 1710, 1717, 1718, 1752, null].map(luogoDiVolterra)).toEqual([false, true, true, false, true, false]);
  });

  it("una contrada senza fuochi nella ricerca resta, a zero", () => {
    const piazza = { id: 1712, fuochi: 187, imponibile_medio: 200, quota_mestiere: 0.3, quota_migrazione: 0, ampiezza_media: 4, filtro: { serie: 32, popolo: 1651 } } as LuogoMappa;
    const [prima, seconda] = contradeConDati([piazza]);
    expect(prima).toMatchObject({ nome: "Piazza", fuochi: 187, filtro: { popolo: 1651 } });
    expect(seconda).toMatchObject({ nome: "Sant'Agnolo", fuochi: 0, imponibile_medio: null, filtro: undefined });
  });
});
