import { describe, expect, it } from "vitest";
import { NON_INDICATO, eta, fiorini, nonIndicato, piviereEPopolo } from "./formato";

describe("fiorini", () => {
  it("distingue il valore assente dallo zero", () => {
    expect(fiorini(null, "it")).toBe(NON_INDICATO);
    expect(fiorini(undefined, "it")).toBe(NON_INDICATO);
    expect(fiorini(0, "it")).toBe("0 fiorini");
  });

  it("formatta con il locale italiano", () => {
    expect(fiorini(12345, "it")).toBe("12.345 fiorini");
  });

  it("in inglese usa il locale e le etichette inglesi", () => {
    expect(fiorini(12345, "en")).toBe("12,345 florins");
    expect(fiorini(1234.5, "en")).toBe("1,234.5 florins");
    expect(fiorini(null, "en")).toBe("Not stated");
    expect(nonIndicato("en")).toBe("Not stated");
  });
});

describe("eta", () => {
  it("i bambini sotto l'anno non sono un dato mancante, il trattino solo se manca", () => {
    expect(eta(0, "it")).toBe("meno di 1 anno");
    expect(eta(0, "en")).toBe("under 1 year");
    expect(eta(42)).toBe("42");
    expect(eta(null)).toBe("-");
    expect(eta(undefined)).toBe("-");
  });

  it("i codici 81, 91 e 99 della fonte sono età approssimate", () => {
    expect([81, 91, 99].map((n) => eta(n, "it"))).toEqual(["79 o 81", "89 o 91", "99 o più"]);
    expect([81, 91, 99].map((n) => eta(n, "en"))).toEqual(["79 or 81", "89 or 91", "99 or over"]);
    expect([80, 90, 98].map((n) => eta(n, "it"))).toEqual(["80", "90", "98"]);
  });
});

describe("piviereEPopolo", () => {
  it("unisce solo le parti presenti", () => {
    expect(piviereEPopolo("San Giovanni", "Santa Maria")).toBe("San Giovanni » Santa Maria");
    expect(piviereEPopolo("San Giovanni", null)).toBe("San Giovanni");
    expect(piviereEPopolo(undefined, "Santa Maria")).toBe("Santa Maria");
    expect(piviereEPopolo(null, "  ")).toBe("");
    expect(piviereEPopolo(null, null)).toBe("");
  });
});
