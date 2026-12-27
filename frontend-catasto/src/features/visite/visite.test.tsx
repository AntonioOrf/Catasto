// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { emptyGroup, eventoAmmesso, type EventoContato } from "@catasto/shared";
import { EMPTY_SIMPLE_FILTERS, SIMPLE_FILTER_PARAMS, type SearchParams } from "../catasto/lib/simple-filters";
import { conta } from "./conta";
import { provenienza } from "./useContaPagine";
import { campiUsati, FERMA_MS, useContaRicerca } from "./useContaRicerca";

const inviati: EventoContato[] = [];
const chiudiPagina = () => window.dispatchEvent(new Event("pagehide"));
const cerca = (filtri: Partial<SearchParams>): SearchParams => ({
  ...EMPTY_SIMPLE_FILTERS,
  sortBy: "nome",
  sortOrder: "ASC",
  advancedMode: false,
  ast: emptyGroup("AND"),
  ...filtri,
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv("PROD", true);
  localStorage.clear();
  inviati.length = 0;
  navigator.sendBeacon = (_url, corpo) => {
    inviati.push(...JSON.parse(String(corpo)));
    return true;
  };
});
afterEach(() => {
  chiudiPagina();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("conta", () => {
  it("raccoglie in memoria e invia quando la pagina si chiude, una volta sola", () => {
    conta("visita");
    conta("pagina", "/mappa");
    expect(inviati).toEqual([]);
    chiudiPagina();
    chiudiPagina();
    expect(inviati).toEqual([{ evento: "visita" }, { evento: "pagina", valore: "/mappa" }]);
  });

  it("non conta in sviluppo né per i redattori collegati", () => {
    vi.stubEnv("PROD", false);
    conta("visita");
    vi.stubEnv("PROD", true);
    localStorage.setItem("catasto-redazione", "1");
    conta("visita");
    chiudiPagina();
    expect(inviati).toEqual([]);
  });
});

it("della provenienza resta solo il dominio, e chi era già sul sito non è una visita nuova", () => {
  expect(provenienza("https://www.unifi.it/cerca?q=nardo", "catasto.it")).toBe("unifi.it");
  expect(provenienza("https://catasto.it/mappa", "catasto.it")).toBeNull();
  expect(provenienza("", "catasto.it")).toBe("diretto");
});

describe("ricerche", () => {
  it("ogni filtro della ricerca semplice ha un nome che il server accetta", () => {
    for (const k of Object.keys(SIMPLE_FILTER_PARAMS)) {
      const [campo] = campiUsati(cerca({ [k]: "1" }));
      expect(eventoAmmesso("filtro", campo), `${k} → ${campo}`).toBe(true);
    }
  });

  it("conta la ricerca su cui ci si ferma, non ogni lettera, e mai il testo", () => {
    const chiave = Object.entries(SIMPLE_FILTER_PARAMS).find(([, v]) => v === "q_persona")![0];
    const { rerender } = renderHook(({ s, n }) => useContaRicerca(s, n), { initialProps: { s: cerca({ [chiave]: "nar" }), n: 9 as number | undefined } });
    vi.advanceTimersByTime(FERMA_MS / 2);
    const finale = cerca({ [chiave]: "nardo" });
    rerender({ s: finale, n: undefined });
    rerender({ s: finale, n: 0 });
    vi.advanceTimersByTime(FERMA_MS);
    rerender({ s: { ...finale, sortBy: "fortune" }, n: 0 });
    vi.advanceTimersByTime(FERMA_MS);
    chiudiPagina();
    expect(inviati).toEqual([{ evento: "ricerca", valore: "semplice" }, { evento: "ricerca_vuota" }, { evento: "filtro", valore: "nome" }]);
  });

  it("senza filtri non è una ricerca", () => {
    renderHook(() => useContaRicerca(cerca({}), 61000));
    vi.advanceTimersByTime(FERMA_MS);
    chiudiPagina();
    expect(inviati).toEqual([]);
  });
});
