import { describe, expect, it } from "vitest";
import { prossima } from "./prossima";

describe("prossima", () => {
  it.each([
    ["quella dopo", [1, 2, 3], 2, [], 3],
    ["salta le copie chiuse insieme", [1, 2, 3, 4], 1, [2, 3], 4],
    ["dall'ultima torna indietro", [1, 2, 3], 3, [], 2],
    ["restano solo copie chiuse", [1, 2, 3], 1, [2, 3], null],
    ["non è nell'elenco (aperta da un link)", [1, 2], 9, [], 1],
    ["elenco vuoto", [], 9, [], null],
  ])("%s", (_caso, elenco, decisa, chiuse, attesa) => {
    expect(prossima(elenco, decisa, chiuse)).toBe(attesa);
  });
});
