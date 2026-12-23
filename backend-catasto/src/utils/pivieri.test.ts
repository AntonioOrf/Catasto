import { describe, expect, it } from "vitest";
import { abbinaLuogo, indicizzaRepetti, type LuogoCatasto, type VoceRepetti } from "./abbina-luoghi.js";
import { centriPivieri, chiavePiviere } from "./pivieri.js";
import { indicizzaToponimi, type Toponimo } from "./toponimi.js";

const voce = (v: Partial<VoceRepetti> & { titolo: string }): VoceRepetti => ({
  slug: "", contesto: "", tipo: "", dedicazione: "", piviere: "", comunita: "", giurisdizione: "", diocesi: "",
  lat: "", lng: "", fonte_coordinate: "", note: "", ...v,
});

const popolo = (nome_popolo: string, nome_piviere = "Piv. di Decimo"): LuogoCatasto => ({
  id_registrazione: nome_popolo, id_serie: "3", nome_serie: "Contado Fiorentino", nome_quartiere: "Quart. di Santo Spirito",
  nome_piviere, nome_popolo, fuochi: "10",
});

const punto = (nome: string, lat: number, lng: number, chiesa = false): Toponimo => ({ nome, lat, lng, fonte: "RETORE", chiesa });

// Il caso reale: "Decimo" è San Casciano in Val di Pesa, non Diecimo in Lucchesia.
const DECIMO = { lat: 43.66, lng: 11.19 };
const luoghi = [
  popolo("Pop. S. Cecilia a Decimo"),
  popolo("Pop. S. Lucia a Talente"),
  popolo("Pop. S. Maria a Casavecchia"),
  popolo("Pop. S. Bartolo a Faltignano"),
  popolo("Pop. S. Lorenzo a Ignoto"),
];
const voci = [
  voce({ titolo: "DECIMO, ora DIECIMO", tipo: "Pieve", lat: "43.96", lng: "10.51", fonte_coordinate: "manual" }),
  voce({ titolo: "FALTIGNANO", dedicazione: "S. Pietro", lat: "43.68", lng: "11.20", fonte_coordinate: "manual" }),
];
const toponimi = [
  punto("Diecimo", 43.96, 10.51),
  punto("Chiesa di S. Lucia a Talente", 43.665, 11.18, true),
  punto("S. Maria a Casavecchia", 43.65, 11.2),
  punto("Faltignano", 43.68, 11.2),
  // Omonimi lontani, uno per popolo: non fanno un piviere.
  punto("Casavecchia", 43.95, 11.6),
  punto("Talente", 43.4, 11.5),
];

function prepara(membri = luoghi, punti = toponimi, repetti = voci) {
  const indice = indicizzaRepetti(repetti);
  const top = indicizzaToponimi(punti);
  return { indice, fonti: { toponimi: top, centri: centriPivieri(membri, indice, top) } };
}

describe("centriPivieri", () => {
  it("il centro è dove si addensano i popoli, e scarta la pieve omonima lontana", () => {
    const { fonti } = prepara();
    const centro = fonti.centri.get(chiavePiviere(luoghi[0]))!;
    expect(centro.lat).toBeCloseTo(DECIMO.lat, 1);
    expect(centro.lng).toBeCloseTo(DECIMO.lng, 1);
    expect(centro).toMatchObject({ confermati: 3, votanti: 3, pieve: null });
  });

  it("fra le pievi omonime sceglie quella vicina ai popoli", () => {
    const giusta = voce({ titolo: "DECIMO (S. CECILIA A)", lat: "43.66", lng: "11.19", fonte_coordinate: "distanza" });
    const { fonti } = prepara(luoghi, toponimi, [...voci, giusta]);
    expect(fonti.centri.get(chiavePiviere(luoghi[0]))?.pieve?.titolo).toBe("DECIMO (S. CECILIA A)");
  });

  it("con pochi popoli o voti divisi non decide", () => {
    expect(prepara(luoghi.slice(0, 3)).fonti.centri.size).toBe(0);
    const doppi = toponimi.flatMap((p) => [p, { ...p, lat: p.lat - 0.4 }]);
    expect(prepara(luoghi, doppi).fonti.centri.size).toBe(0);
  });

  it("vota solo per i pivieri: un vicariato porta il nome di un centro noto", () => {
    expect(prepara(luoghi.map((l) => ({ ...l, nome_piviere: "Vicariato di Decimo" }))).fonti.centri.size).toBe(0);
  });
});

describe("abbinaLuogo con i toponimi", () => {
  const { indice, fonti } = prepara();
  const abbina = (l: LuogoCatasto) => abbinaLuogo(l, indice, fonti);

  it("sicura: santo e località nello stesso toponimo, dentro il piviere", () => {
    expect(abbina(luoghi[1])).toMatchObject({ certezza: "sicura", lat: 43.665, lng: 11.18, motivo: "chiesa_e_localita", voce: null });
  });

  it("localita: il paese c'è ma la chiesa è un'altra", () => {
    expect(abbina(luoghi[3])).toMatchObject({ certezza: "localita", lat: 43.68, motivo: "vicino_pieve;dedicazione_diversa" });
  });

  it("solo_piviere: senza pieve vale il centro dei popoli", () => {
    const a = abbina(luoghi[4]);
    expect(a.certezza).toBe("solo_piviere");
    expect(a.centro).toMatchObject({ confermati: 3 });
    expect(a.lat).toBeCloseTo(DECIMO.lat, 1);
  });

  it("l'omonimo lontano non è più sicuro: senza i toponimi lo era", () => {
    expect(abbinaLuogo(popolo("Com. Decimo"), indice)).toMatchObject({ certezza: "sicura", lat: 43.96 });
    expect(abbina(luoghi[0]).lat).toBeCloseTo(DECIMO.lat, 1);
  });

  it("approssimata se il Repetti e la chiesa trovata non concordano", () => {
    const talente = voce({ titolo: "TALENTE", dedicazione: "S. Lucia", lat: "43.62", lng: "11.25", fonte_coordinate: "manual" });
    const p = prepara(luoghi, toponimi, [...voci, talente]);
    expect(abbinaLuogo(luoghi[1], p.indice, p.fonti)).toMatchObject({ certezza: "approssimata", motivo: "fonti_discordi", lat: 43.62 });
  });
});
