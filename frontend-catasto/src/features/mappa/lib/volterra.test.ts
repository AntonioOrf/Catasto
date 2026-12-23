import { describe, expect, it } from "vitest";
import type { Punto } from "./gonfaloni";
import { VOLTERRA } from "./volterra";
import { zoneIn } from "./zone.test-utils";

describe("contrade di Volterra", () => {
  // Posizione attuale (OpenStreetMap), contrada secondo Ircani Menichini 2007.
  const LUOGHI: [nome: string, contrada: string, dove: Punto][] = [
    ["Il Duomo", "Piazza", [43.40177, 10.85863]],
    ["Il Palazzo dei Priori", "Piazza", [43.40205, 10.8594]],
    ["San Michele Arcangelo", "Sant'Agnolo", [43.40262, 10.86145]],
    ["L'oratorio di Sant'Antonio Abate", "Sant'Agnolo", [43.4014, 10.86274]],
    ["San Pietro in Selci", "Porta a Selci", [43.40072, 10.8655]],
    ["Sant'Agostino", "Porta a Selci", [43.40126, 10.86346]],
    ["San Cristoforo", "Borgo Santa Maria", [43.40286, 10.8575]],
    ["San Francesco", "Santo Stefano", [43.40435, 10.8558]],
    ["La chiesa in rovina di Santo Stefano", "Santo Stefano", [43.40548, 10.85349]],
    ["Santa Chiara", "Prato Marzio", [43.4075, 10.8515]],
    ["L'attuale chiesa di San Giusto", "Prato Marzio", [43.4108, 10.8504]],
  ];
  it.each(LUOGHI)("%s cade in %s, e solo lì", (_nome, contrada, dove) => {
    expect(zoneIn(VOLTERRA, dove)).toEqual([contrada]);
  });
});
