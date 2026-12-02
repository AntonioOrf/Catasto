import { describe, expect, it, vi } from "vitest";

vi.mock("../config/db.js", () => ({ default: {} }));

const { toVolume } = await import("./archivio.model.js");

const riga = {
  unita_archivistica: "21333984",
  risorsa: "79672373F105420E80AE68A6A44C3F32",
  manifest: "436CA6660E754D5882AA152078C1AAA7",
};

describe("toVolume", () => {
  it("compone manifest e scheda sul Portale Archivi Nazionali", () => {
    expect(toVolume(riga)).toEqual({
      unitaArchivistica: "21333984",
      manifestUrl:
        "https://public-api.prod.os01.ocp.cineca.it/api/v1/apipublic/resource/79672373F105420E80AE68A6A44C3F32/manifest/436CA6660E754D5882AA152078C1AAA7",
      schedaUrl: "https://archivinazionali.cultura.gov.it/it/unita-archivistica/-/ua/view/21333984",
    });
  });

  it("scarta righe assenti o con valori che non sono identificativi", () => {
    expect(toVolume(undefined)).toBeNull();
    expect(toVolume({ ...riga, unita_archivistica: "1/../x" })).toBeNull();
    expect(toVolume({ ...riga, risorsa: "../../altro" })).toBeNull();
    expect(toVolume({ ...riga, manifest: "" })).toBeNull();
  });
});
