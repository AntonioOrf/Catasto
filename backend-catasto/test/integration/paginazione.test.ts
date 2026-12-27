import "./env.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { ApiResponse, Fuoco } from "@catasto/shared";
import pool from "../../src/config/db.js";
import { startApp } from "./app.js";

let app: Awaited<ReturnType<typeof startApp>>;
beforeAll(async () => {
  app = await startApp();
});
afterAll(async () => {
  await app.close();
  await pool.end();
});

const cerca = async (query: string) =>
  ((await (await fetch(`${app.base}?${query}`)).json()) as ApiResponse<Fuoco[]>).data;

describe("paginazione dell'elenco", () => {
  // "localita" ordina su tabelle unite, gli altri su colonne del fuoco.
  it.each(["nome", "localita", "fortune"])("le pagine per %s, in fila, danno l'elenco intero", async (sort) => {
    for (const order of ["ASC", "DESC"]) {
      const criteri = `sort_by=${sort}&order=${order}`;
      const intero = await cerca(`${criteri}&limit=50`);
      const pagine = await Promise.all([1, 2, 3, 4].map((p) => cerca(`${criteri}&limit=3&page=${p}`)));
      expect(intero).toHaveLength(10);
      expect(pagine.flat()).toEqual(intero);
    }
  });

  it("vale anche con un filtro su una tabella unita", async () => {
    const criteri = "q_localita=lorenzo&sort_by=localita";
    const intero = await cerca(`${criteri}&limit=50`);
    expect(intero.length).toBeGreaterThan(2);
    expect([...(await cerca(`${criteri}&limit=2`)), ...(await cerca(`${criteri}&limit=2&page=2`))]).toEqual(intero.slice(0, 4));
  });
});
