import { describe, expect, it } from "vitest";
import { CAPPELLE_FUORI_MURA_PISA, type LuogoMappa } from "@catasto/shared";
import { CITTA } from "./citta";
import { dentroPoligono, type Punto } from "./gonfaloni";
import { CONFINI_PISA, QUARTIERI_PISA, conPosizionePropria, luogoDiPisa, quartiereDelLuogo, quartieriConDati } from "./pisa";

const luogo = (id: number, fuochi: number, extra: Partial<LuogoMappa> = {}): LuogoMappa => ({
  id, fuochi, lat: 43.7167, lng: 10.4, certezza: "solo_piviere", nome: `Cap. ${id}`, piviere: null, serie: "Città di Pisa", nome_moderno: null,
  imponibile_medio: 100, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 4, ...extra,
});

describe("quartieri di Pisa", () => {
  it("ogni quartiere ha un confine chiuso, con il suo nome dentro e tutto nel riquadro della città", () => {
    expect(CONFINI_PISA.size).toBe(4);
    const [[sud, ovest], [nord, est]] = CITTA.pisa.riquadro;
    for (const q of QUARTIERI_PISA) {
      const confine = CONFINI_PISA.get(q.id)!;
      expect(confine[0], q.nome).toEqual(confine.at(-1));
      expect(dentroPoligono(q.etichetta, confine), q.nome).toBe(true);
      expect(confine.every(([lat, lng]) => lat > sud && lat < nord && lng > ovest && lng < est), q.nome).toBe(true);
    }
  });

  // Posizione attuale delle chiese (Wikidata, OpenStreetMap), quartiere del catasto.
  const CHIESE: [nome: string, id: number, dove: Punto][] = [
    ["San Martino", 1314, [43.71275, 10.40475]],
    ["San Sepolcro", 1316, [43.71446, 10.40349]],
    ["Santa Cristina", 1321, [43.71572, 10.40003]],
    ["Santa Maria Maddalena", 1322, [43.7147, 10.39868]],
    ["San Paolo a Ripa d'Arno", 1326, [43.71292, 10.3935]],
    ["San Vito", 1329, [43.71491, 10.39322]],
    ["San Nicola", 1331, [43.71675, 10.39674]],
    ["San Sisto", 1332, [43.71952, 10.39919]],
    ["Santa Eufrasia", 1336, [43.71972, 10.39828]],
    ["Santa Maria Maggiore (il Duomo)", 1345, [43.72328, 10.39573]],
    ["San Salvatore in Porta Aurea", 1349, [43.71678, 10.39958]],
    ["San Frediano", 1352, [43.71796, 10.39937]],
    ["Santa Cecilia", 1360, [43.71837, 10.40339]],
    ["San Matteo", 1370, [43.71444, 10.40753]],
    ["Sant'Andrea", 1372, [43.71625, 10.40578]],
    ["San Paolo all'Orto", 1373, [43.71756, 10.40444]],
    ["San Luca", 1374, [43.71564, 10.40637]],
    ["San Pietro in Vincoli", 1375, [43.71632, 10.40386]],
    ["San Michele in Borgo", 1376, [43.71689, 10.40254]],
    ["San Marco in Calcesana", 1378, [43.71511, 10.41094]],
    ["San Silvestro", 1380, [43.71438, 10.41016]],
  ];
  it.each(CHIESE)("%s cade nel quartiere del catasto, e solo in quello", (_nome, id, dove) => {
    const dentro = QUARTIERI_PISA.filter((q) => dentroPoligono(dove, CONFINI_PISA.get(q.id)!));
    expect(dentro.map((q) => q.nome)).toEqual([quartiereDelLuogo(id)?.nome]);
  });

  it("riconosce i luoghi della città, anche senza quartiere", () => {
    expect(quartiereDelLuogo(1329)?.nome).toBe("Ponte");
    expect(quartiereDelLuogo(1755)).toBeNull();
    expect([1309, 1310, 1381, 1382, 1751, 1755].map(luogoDiPisa)).toEqual([false, true, true, false, true, true]);
    expect(CAPPELLE_FUORI_MURA_PISA.every((id) => quartiereDelLuogo(id) !== null)).toBe(true);
  });

  it("separa le cappelle fuori dalle mura; chi non ha fuochi resta a zero", () => {
    const dati = { fuochi: 58, fuori_mura: 18, senza_quartiere: 0, quartieri: [{ id: 20, fuochi: 40, imponibile_medio: 175, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 4 }] };
    const [kinzica, ponte] = quartieriConDati(dati, [luogo(1314, 40), luogo(1325, 18)]);
    expect(kinzica).toMatchObject({ nome: "Kinzica", fuochi: 40, fuochi_fuori: 18 });
    expect(kinzica.cappelle.map((l) => l.id)).toEqual([1314]);
    expect(ponte).toMatchObject({ fuochi: 0, imponibile_medio: null, cappelle: [] });
  });

  it("resta un cerchio solo la cappella fuori dalle mura con una posizione sua", () => {
    expect(conPosizionePropria(luogo(1368, 28, { certezza: "sicura" }))).toBe(true);
    expect(conPosizionePropria(luogo(1325, 18))).toBe(false);
    expect(conPosizionePropria(luogo(1314, 137, { certezza: "sicura" }))).toBe(false);
  });
});
