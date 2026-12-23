import { describe, expect, it } from "vitest";
import { differenzeAbbinamenti } from "./differenze-luoghi.js";

const riga = (id: string, lat: string, certezza = "sicura") => ({ id_registrazione: id, lat, lng: lat && "11.2", certezza, repetti_titolo: "X", motivo: "" });

describe("differenzeAbbinamenti", () => {
  it("tiene solo i luoghi cambiati, dai più spostati, con i valori di prima", () => {
    const prima = [riga("1", "43.5"), riga("2", "43.5"), riga("3", ""), riga("4", "43.5")];
    const dopo = [riga("1", "43.5"), riga("2", "43.6"), riga("3", "43.5", "localita"), riga("4", "44.5"), riga("5", "43.5")];
    const diff = differenzeAbbinamenti(prima, dopo);
    expect(diff.map((r) => r.id_registrazione)).toEqual(["4", "2", "3", "5"]);
    expect(diff[1]).toMatchObject({ spostamento_km: "11.1", lat_prima: "43.5", lat: "43.6" });
    expect(diff[2]).toMatchObject({ spostamento_km: "", certezza_prima: "sicura", certezza: "localita" });
  });
});
