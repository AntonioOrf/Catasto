import { describe, expect, it } from "vitest";
import { distanzaKm } from "./repetti.js";
import {
  cercaChiesa,
  cercaLocalita,
  gaussBoagaAWgs84,
  indicizzaToponimi,
  leggiToponimi,
  paroleSanto,
  raggruppa,
  rappresentante,
  scriviToponimi,
  type Toponimo,
} from "./toponimi.js";

const t = (nome: string, lat = 43.6, lng = 11.2, chiesa = false): Toponimo => ({ nome, lat, lng, fonte: "RETORE", chiesa });

describe("gaussBoagaAWgs84", () => {
  it("coincide con la trasformazione EPSG:3003 -> 4326 di PROJ entro un metro", () => {
    // Valori calcolati con pyproj.
    for (const [est, nord, lat, lng] of [
      [1681000, 4849000, 43.77179330485, 11.248581336158],
      [1577353.26, 4880954.2, 44.077530320761, 9.965716860582],
      [1730000, 4790000, 43.227614833464, 11.831818167470],
    ]) {
      expect(distanzaKm(gaussBoagaAWgs84(est, nord), { lat, lng })).toBeLessThan(0.001);
    }
  });
});

describe("ricerca dei toponimi", () => {
  const indice = indicizzaToponimi([
    t("Chiesa di S. Donato a Luciana"),
    t("Luciana"),
    t("La Pieve di Luciana"),
    t("Podere Luciana"),
    t("S. Maria a Luciana"),
    t("Popolo di San Michele Arcangiolo al Pontassieve"),
  ]);
  const nomi = (punti: Toponimo[]) => punti.map((p) => p.nome);

  it("la chiesa richiede santo e località", () => {
    expect(nomi(cercaChiesa(indice, "S. Donato", ["Luciana"]))).toEqual(["Chiesa di S. Donato a Luciana"]);
    expect(cercaChiesa(indice, "S. Donato", ["Marcialla"])).toEqual([]);
    expect(cercaChiesa(indice, "", ["Luciana"])).toEqual([]);
  });

  it("la località è il nome intero, senza articoli né prefissi", () => {
    expect(nomi(cercaLocalita(indice, ["Luciana"]))).toEqual(["Luciana"]);
  });

  it("S. Agnolo e S. Michele sono lo stesso santo", () => {
    expect(paroleSanto("S. Agnolo")).toEqual(paroleSanto("S. Michele"));
    expect(cercaChiesa(indice, "S. Agnolo", ["Sieve"])).toHaveLength(1);
  });

  it("raggruppa i punti dello stesso luogo e preferisce l'edificio di culto", () => {
    const gruppi = raggruppa([t("a", 43.6), t("b", 43.605, 11.2, true), t("c", 43.8)], 1.5);
    expect(gruppi.map(nomi)).toEqual([["a", "b"], ["c"]]);
    expect(rappresentante(gruppi[0]).nome).toBe("b");
  });

  it("il CSV si rilegge uguale", () => {
    const punti = [t("Lion d'oro, presso", 43.5, 11.1, true)];
    expect(leggiToponimi(scriviToponimi(punti))).toEqual(punti);
    expect(() => leggiToponimi("nome,lat\na,1")).toThrow(/attese le colonne/);
  });
});
