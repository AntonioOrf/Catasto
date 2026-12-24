import { describe, expect, it } from "vitest";
import type { Punto } from "./gonfaloni";
import { SAN_MINIATO } from "./san-miniato";
import { zoneIn } from "./zone.test-utils";

describe("terzieri di San Miniato", () => {
  // Posizione attuale (OpenStreetMap), terziere secondo lo statuto del 1337 (Fiumalbi 2020).
  const LUOGHI: [nome: string, terziere: string, dove: Punto][] = [
    ["San Domenico", "Fuoriporta", [43.67949, 10.84926]],
    ["San Martino", "Fuoriporta", [43.68146, 10.84678]],
    ["Piazza del Popolo", "Fuoriporta", [43.67992, 10.84892]],
    ["Il Duomo", "Castelvecchio", [43.67965, 10.85171]],
    ["La Rocca", "Castelvecchio", [43.68087, 10.85295]],
    ["Il Palazzo comunale", "Castelvecchio", [43.67956, 10.85267]],
    ["Santo Stefano", "Castelvecchio", [43.6801, 10.85471]],
    ["Il Seminario", "Castelvecchio", [43.67919, 10.85157]],
    ["San Francesco", "Poggighisi", [43.68171, 10.85461]],
    ["San Paolo", "Poggighisi", [43.68046, 10.85861]],
    ["Santa Caterina", "Poggighisi", [43.6809, 10.86135]],
    ["Palazzo Buonaparte", "Poggighisi", [43.67989, 10.85587]],
  ];
  it.each(LUOGHI)("%s cade in %s, e solo lì", (_nome, terziere, dove) => {
    expect(zoneIn(SAN_MINIATO, dove)).toEqual([terziere]);
  });
});
