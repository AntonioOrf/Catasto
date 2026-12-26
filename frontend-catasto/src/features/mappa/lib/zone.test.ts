import { describe, expect, it } from "vitest";
import type { LuogoMappa } from "@catasto/shared";
import { CITTA } from "./citta";
import { CITTA_A_LUOGHI, NOMI_CITTA_A_LUOGHI, cittaDelLuogo, contadoSullaCitta, nonRegistrata, zoneConDati } from "./zone";
import { zoneIn } from "./zone.test-utils";

const luogo = (id: number, extra: Partial<LuogoMappa> = {}): LuogoMappa => ({
  id, fuochi: 187, bocche: 748, lat: 43.67965, lng: 10.85171, certezza: "solo_piviere", nome: `Luogo ${id}`, piviere: null, serie: null, nome_moderno: null,
  imponibile_medio: 200, quota_mestiere: 0.3, quota_migrazione: 0, ampiezza_media: 4, filtro: { serie: 32, popolo: 1651 }, ...extra,
});

describe.each(NOMI_CITTA_A_LUOGHI)("zone di %s", (citta) => {
  const dati = CITTA_A_LUOGHI[citta];

  it("ogni zona ha un confine chiuso, con il suo nome dentro e tutto nel riquadro della città", () => {
    expect(dati.confini.size).toBe(dati.zone.length);
    const [[sud, ovest], [nord, est]] = CITTA[citta].riquadro;
    for (const z of dati.zone) {
      const confine = dati.confini.get(z.id)!;
      expect(confine[0], z.nome).toEqual(confine.at(-1));
      expect(zoneIn(dati, z.etichetta), z.nome).toEqual([z.nome]);
      expect(confine.every(([lat, lng]) => lat > sud && lat < nord && lng > ovest && lng < est), z.nome).toBe(true);
    }
  });

  it("i tratti approssimati seguono i confini", () => {
    const vertici = new Set([...dati.confini.values()].flat().map(String));
    expect(dati.approssimati.length).toBeGreaterThan(0);
    expect(dati.approssimati.flat().every((p) => vertici.has(String(p)))).toBe(true);
  });
});

describe("città fatte di luoghi", () => {
  it("riconosce i luoghi delle città, anche senza zona", () => {
    expect([1709, 1710, 1752, 114, 115, 116, 117, 617, 618, 625, 626, null].map(cittaDelLuogo)).toEqual([null, "volterra", "volterra", null, "sanMiniato", "sanMiniato", null, null, "prato", "prato", null, null]);
  });

  it("una zona senza fuochi nella ricerca resta, a zero", () => {
    const [prima, seconda] = zoneConDati("volterra", [luogo(1712)]);
    expect(prima).toMatchObject({ nome: "Piazza", fuochi: 187, bocche: 748, filtro: { popolo: 1651 } });
    expect(seconda).toMatchObject({ nome: "Sant'Agnolo", fuochi: 0, bocche: 0, imponibile_medio: null, filtro: undefined });
  });

  it("solo Castelvecchio non è registrato", () => {
    expect(NOMI_CITTA_A_LUOGHI.flatMap((c) => CITTA_A_LUOGHI[c].zone).filter(nonRegistrata).map((z) => z.nome)).toEqual(["Castelvecchio"]);
  });

  it("trova i luoghi del contado messi sulla città, non quelli con una posizione loro", () => {
    const luoghi = [luogo(117), luogo(124, { certezza: "sicura" }), luogo(118, { lat: 43.688539, lng: 10.860125 })];
    expect(contadoSullaCitta("sanMiniato", luoghi).map((l) => l.id)).toEqual([117]);
    expect(contadoSullaCitta("volterra", luoghi)).toEqual([]);
  });
});
