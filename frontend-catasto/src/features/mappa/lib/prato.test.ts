import { describe, expect, it } from "vitest";
import type { Punto } from "./gonfaloni";
import { PRATO } from "./prato";
import { zoneIn } from "./zone.test-utils";

describe("porte di Prato", () => {
  // Porte del cerchio vecchio secondo il Repetti (1841); San Pier Forelli stava «a Porta Fuja».
  const LUOGHI: [nome: string, porta: string, dove: Punto][] = [
    ["Porta Travaglio", "Travaglio", [43.88241, 11.09755]],
    ["Porta San Giovanni", "San Giovanni", [43.88191, 11.0991]],
    ["Porta Tiezi", "Tiezi", [43.88097, 11.0991]],
    ["La targa di Porta Capo di Ponte", "Capo di Ponte", [43.87964, 11.09907]],
    ["Porta a Corte", "A Corte", [43.87924, 11.0979]],
    ["Il castello dell'Imperatore", "A Corte", [43.8787, 11.0989]],
    ["Porta Santa Trinita", "Santa Trinita", [43.87791, 11.0948]],
    ["La targa di Porta Fuia", "Leone o Fuia", [43.87978, 11.09355]],
    ["San Pier Forelli", "Leone o Fuia", [43.87955, 11.0937]],
    ["La torre di Porta Gualdimari", "Gualdimare", [43.88153, 11.09512]],
  ];
  it.each(LUOGHI)("%s cade in %s, e solo lì", (_nome, porta, dove) => {
    expect(zoneIn(PRATO, dove)).toEqual([porta]);
  });
});
