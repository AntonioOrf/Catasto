import { describe, expect, it } from "vitest";
import { CAPPELLE_FUORI_MURA_PISA, type LuogoMappa } from "@catasto/shared";
import { CITTA } from "./citta";
import { dentroPoligono, type Punto } from "./gonfaloni";
import { CITTA_A_CAPPELLE, NOMI_CITTA_A_CAPPELLE, cittaDelQuartiere, cittaDellaCappella, conPosizionePropria, quartiereDelLuogo, quartieriConDati } from "./cappelle";

const luogo = (id: number, fuochi: number, extra: Partial<LuogoMappa> = {}): LuogoMappa => ({
  id, fuochi, bocche: fuochi * 4, lat: 43.7167, lng: 10.4, certezza: "solo_piviere", nome: `Cap. ${id}`, piviere: null, serie: "Città di Pisa", nome_moderno: null,
  imponibile_medio: 100, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 4, ...extra,
});

describe("quartieri di Pisa e di Pistoia", () => {
  it.each(NOMI_CITTA_A_CAPPELLE)("%s: ogni quartiere ha un confine chiuso, con il suo nome dentro e tutto nel riquadro della città", (citta) => {
    const { quartieri, confini } = CITTA_A_CAPPELLE[citta];
    expect([...confini.keys()].sort()).toEqual(quartieri.map((q) => q.id).sort());
    const [[sud, ovest], [nord, est]] = CITTA[citta].riquadro;
    for (const q of quartieri) {
      const confine = confini.get(q.id)!;
      expect(confine[0], q.nome).toEqual(confine.at(-1));
      expect(dentroPoligono(q.etichetta, confine), q.nome).toBe(true);
      expect(confine.every(([lat, lng]) => lat > sud && lat < nord && lng > ovest && lng < est), q.nome).toBe(true);
    }
  });

  // I tratti sono disegnati sopra i poligoni: un punto che non sta sul confine di due quartieri si vedrebbe fuori posto.
  it("a Pistoia i tratti approssimati sono i confini fra i quartieri", () => {
    const { confini, approssimati = [] } = CITTA_A_CAPPELLE.pistoia;
    expect(approssimati).toHaveLength(5);
    for (const [lat, lng] of approssimati.flat()) {
      const vicini = [...confini.values()].filter((confine) => confine.some((p) => p[0] === lat && p[1] === lng));
      expect(vicini.length, `${lat}, ${lng}`).toBeGreaterThanOrEqual(2);
    }
  });

  // Posizione delle chiese (Wikidata, OpenStreetMap; per Pistoia ricontrollata, docs/frontend.md § 6.11), quartiere del catasto.
  // Di San Michele in Bonaccio (1555), a Pistoia, si conosce solo la via.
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
    ["San Piero in Cappella", 1529, [43.932864, 10.918461]],
    ["San Paolo", 1530, [43.93081, 10.91861]],
    ["Santa Maria Nuova", 1531, [43.930897, 10.921069]],
    ["San Matteo", 1532, [43.932558, 10.917641]],
    ["San Pier Maggiore", 1533, [43.9325, 10.920556]],
    ["Santa Maria in Torre", 1534, [43.933542, 10.915172]],
    ["San Jacopo in Castellare", 1535, [43.935139, 10.916028]],
    ["San Prospero", 1536, [43.93487, 10.91391]],
    ["Sant'Andrea", 1537, [43.935528, 10.914278]],
    ["Santa Maria in Borgostrada (San Biagio)", 1538, [43.934722, 10.914806]],
    ["San Michele in Cioncio", 1539, [43.93442, 10.9161]],
    ["Santa Maria in Ripalta", 1540, [43.936592, 10.913656]],
    ["Santa Maria Maddalena al Prato", 1541, [43.936284, 10.912019]],
    ["Santa Maria Presbiteri Anselmi (del Giglio)", 1542, [43.933122, 10.916256]],
    ["San Bartolomeo", 1543, [43.93425, 10.92038]],
    ["Sant'Ilario", 1544, [43.934206, 10.916628]],
    ["San Marco", 1545, [43.934714, 10.920103]],
    ["Santa Maria in Borgo (Santa Liberata)", 1546, [43.93418, 10.91916]],
    ["San Salvatore", 1547, [43.934408, 10.918121]],
    ["Santa Maria Maggiore (Cavaliera)", 1548, [43.933991, 10.917843]],
    ["San Zeno (il Duomo)", 1549, [43.93334, 10.91792]],
    ["San Leonardo", 1550, [43.935625, 10.921411]],
    ["San Giovanni Fuorcivitas", 1551, [43.932011, 10.91649]],
    ["Sant'Anastasio", 1552, [43.932289, 10.916375]],
    ["Santa Maria Forisportam (Madonna dell'Umiltà)", 1553, [43.932878, 10.914106]],
    ["San Piero in Strada", 1554, [43.930388, 10.907938]],
    ["San Giovanni in Corte (il battistero)", 1556, [43.933113, 10.917088]],
    ["San Vitale", 1557, [43.93192, 10.91183]],
  ];
  it.each(CHIESE)("%s cade nel quartiere del catasto, e solo in quello", (_nome, id, dove) => {
    const { quartieri, confini } = CITTA_A_CAPPELLE[cittaDellaCappella(id)!];
    const dentro = quartieri.filter((q) => dentroPoligono(dove, confini.get(q.id)!));
    expect(dentro.map((q) => q.nome)).toEqual([quartiereDelLuogo(id)?.nome]);
  });

  it("riconosce i luoghi della città, anche senza quartiere", () => {
    expect(quartiereDelLuogo(1329)?.nome).toBe("Ponte");
    expect(quartiereDelLuogo(1755)).toBeNull();
    expect([1309, 1310, 1381, 1382, 1751, 1755].map(cittaDellaCappella)).toEqual([null, "pisa", "pisa", null, "pisa", "pisa"]);
    expect([1528, 1529, 1557, 1558].map(cittaDellaCappella)).toEqual([null, "pistoia", "pistoia", null]);
    expect([20, 27, 30, 35, null].map(cittaDelQuartiere)).toEqual(["pisa", "pistoia", "pistoia", null, null]);
    expect(CAPPELLE_FUORI_MURA_PISA.every((id) => quartiereDelLuogo(id) !== null)).toBe(true);
  });

  it("separa le cappelle fuori dalle mura; chi non ha fuochi resta a zero", () => {
    const dati = { fuochi: 58, bocche: 232, fuori_mura: 18, bocche_fuori_mura: 72, senza_quartiere: 0, bocche_senza_quartiere: 0, quartieri: [{ id: 20, fuochi: 40, bocche: 160, imponibile_medio: 175, quota_mestiere: 0, quota_migrazione: 0, ampiezza_media: 4 }] };
    const [kinzica, ponte] = quartieriConDati("pisa", dati, [luogo(1314, 40), luogo(1325, 18)]);
    expect(kinzica).toMatchObject({ nome: "Kinzica", fuochi: 40, fuochi_fuori: 18 });
    expect(kinzica.cappelle.map((l) => l.id)).toEqual([1314]);
    expect(ponte).toMatchObject({ fuochi: 0, bocche: 0, imponibile_medio: null, cappelle: [] });
  });

  it("resta un cerchio solo la cappella fuori dalle mura con una posizione sua", () => {
    expect(conPosizionePropria(luogo(1368, 28, { certezza: "sicura" }))).toBe(true);
    expect(conPosizionePropria(luogo(1325, 18))).toBe(false);
    expect(conPosizionePropria(luogo(1314, 137, { certezza: "sicura" }))).toBe(false);
  });
});
