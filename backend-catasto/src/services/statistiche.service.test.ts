import { describe, expect, it, vi } from "vitest";

vi.mock("../config/db.js", () => ({ default: {} }));
const { contaEventi, giornoRoma } = await import("./statistiche.service.js");

describe("contaEventi", () => {
  it("somma gli eventi uguali e scarta quelli fuori elenco", () => {
    expect(
      contaEventi([
        { evento: "visita" },
        { evento: "pagina", valore: "/mappa" },
        { evento: "pagina", valore: "/mappa" },
        { evento: "filtro", valore: "nome" },
        { evento: "provenienza", valore: "www.unifi.it" },
        // Testo libero, indirizzi interi, chiavi degli oggetti e forme sbagliate.
        { evento: "filtro", valore: "RUCELLAI" },
        { evento: "pagina", valore: "/admin" },
        { evento: "provenienza", valore: "https://unifi.it/?q=rucellai" },
        { evento: "visita", valore: "x" },
        { evento: "constructor", valore: "name" },
        { evento: "filtro", valore: "constructor" },
        { evento: "visitatore" },
        null,
        "visita",
      ]),
    ).toEqual([
      { evento: "visita", valore: "", n: 1 },
      { evento: "pagina", valore: "/mappa", n: 2 },
      { evento: "filtro", valore: "nome", n: 1 },
      { evento: "provenienza", valore: "www.unifi.it", n: 1 },
    ]);
  });

  it("oltre il massimo per invio non conta, e un corpo che non è un elenco vale zero", () => {
    expect(contaEventi(Array(80).fill({ evento: "scheda" }))).toEqual([{ evento: "scheda", valore: "", n: 50 }]);
    for (const corpo of [undefined, {}, "x", null]) expect(contaEventi(corpo)).toEqual([]);
  });
});

it.each([
  ["2026-07-01T21:59:00Z", "2026-07-01"],
  ["2026-07-01T22:01:00Z", "2026-07-02"],
  ["2026-12-31T23:01:00Z", "2027-01-01"],
])("il giorno è quello di Roma: %s", (istante, giorno) => {
  expect(giornoRoma(new Date(istante))).toBe(giorno);
});
