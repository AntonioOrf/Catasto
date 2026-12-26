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
    // Case del catasto del 1427 in luoghi che si riconoscono ancora (ASFi, Catasto, 135 e 176).
    ["Palazzuolo, oggi via Mazzini", "Capo di Ponte", [43.8788, 11.10055]],
    ["Le Carbonaie, oggi via Carbonaia", "Santa Trinita", [43.8773, 11.0962]],
    ["Lo spedale della Misericordia", "Leone o Fuia", [43.87995, 11.0912]],
    ["L'Aiale, oggi via dell'Aiale", "Leone o Fuia", [43.87981, 11.09444]],
    ["Il Mercatale", "Tiezi", [43.88076, 11.10175]],
    ["Le Fornaci, al canto alle Tre Gore", "San Giovanni", [43.8825, 11.09876]],
  ];
  it.each(LUOGHI)("%s cade in %s, e solo lì", (_nome, porta, dove) => {
    expect(zoneIn(PRATO, dove)).toEqual([porta]);
  });
});
