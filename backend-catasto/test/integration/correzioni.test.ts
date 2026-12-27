import "./env.js";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Fuoco, FuocoCorreggibile, ModificheElenco, Parenti } from "@catasto/shared";
import pool from "../../src/config/db.js";
import { RedattoreModel } from "../../src/models/redattore.model.js";
import { SegnalazioneService } from "../../src/services/segnalazione.service.js";

const { default: app } = await import("../../src/app.js");

// Fuochi solo di questi test: gli altri file contano e sommano quelli della fixture.
const ID = 900_001;
const ALTRO = 900_002;

let server: Server;
let api: string;
let token: string;

beforeAll(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  api = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  ({ token } = await RedattoreModel.crea("Dina"));
  await pool.query(
    `INSERT INTO fuochi (ID_Fuochi, Nome_Fuoco, Volume_Fuoco, Foglio_Fuoco, Fortune_Fuoco, Deduzioni_Fuoco, Imponibile_Fuoco, Mestiere_Fuoco)
     VALUES (?, 'GIOVA5NI TONIO', '64', '12', 100, 40, 60, 1), (?, 'ALTRO', '64', '13', 1, 0, 1, 1)`,
    [ID, ALTRO],
  );
  await pool.query("INSERT INTO parenti (ID_FUOCO, N_Parenti, Eta, Parentela, Sesso) VALUES (?, 1, 45, 1, 1), (?, 3, NULL, 3, 1)", [ID, ID]);
});
afterAll(async () => {
  await pool.query("DELETE FROM parenti WHERE ID_FUOCO = ?", [ID]);
  await pool.query("DELETE FROM fuochi WHERE ID_Fuochi IN (?, ?)", [ID, ALTRO]);
  await new Promise((r) => server.close(r));
  await pool.end();
});

const chiama = (init: RequestInit = {}, id = ID) =>
  fetch(`${api}/admin/fuochi/${id}`, { ...init, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` } });
const correggi = (modifiche: object[], extra = {}) =>
  chiama({ method: "PATCH", body: JSON.stringify({ modifiche, motivo: "Letto sulla carta", ...extra }) });
const leggi = async () => ((await (await chiama()).json()) as { data: FuocoCorreggibile }).data;

describe("correzione di un fuoco", () => {
  it("senza accesso: 401", async () => {
    expect((await fetch(`${api}/admin/fuochi/${ID}`)).status).toBe(401);
    expect((await fetch(`${api}/admin/fuochi/${ID}`, { method: "PATCH" })).status).toBe(401);
  });

  it("cambia fuoco e membro, si vede sul sito e resta nel registro con autore e motivo", async () => {
    const { id: idSegnalazione } = await SegnalazioneService.create(
      { id_fuoco: ID, tipo: "dato_errato", campo: "nome", valore_proposto: "GIOVANNI TONIO", email: "ada@example.org" },
      undefined,
    );
    const prima = await leggi();
    expect(prima).toMatchObject({ membri: [1, 3], valori: { fortune: 100, "parente.3.eta": null }, storico: [] });
    expect(prima.liste.mestiere).toContainEqual({ id: 2, label: "Speziale" });

    const res = await correggi(
      [
        { campo: "nome", prima: "GIOVA5NI TONIO", dopo: " GIOVANNI TONIO " },
        { campo: "mestiere", prima: 1, dopo: 2 },
        { campo: "parente.3.eta", prima: null, dopo: 7 },
      ],
      { id_segnalazione: idSegnalazione },
    );
    expect(res.status).toBe(200);
    const { data } = (await res.json()) as { data: FuocoCorreggibile };
    expect(data.storico).toHaveLength(3);
    expect(data.storico).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ campo: "nome", prima: "GIOVA5NI TONIO", dopo: "GIOVANNI TONIO", motivo: "Letto sulla carta", redattore: "Dina" }),
        expect.objectContaining({ campo: "mestiere", prima: 1, dopo: 2 }),
        expect.objectContaining({ campo: "parente.3.eta", prima: null, dopo: 7 }),
      ]),
    );

    const { data: fuochi } = (await (await fetch(`${api}/catasto?ids=${ID}`)).json()) as { data: Fuoco[] };
    expect(fuochi[0]).toMatchObject({ nome: "GIOVANNI TONIO", mestiere: "Speziale" });
    const parenti = (await (await fetch(`${api}/parenti/${ID}`)).json()) as Parenti[];
    expect(parenti.map((p) => [p.n, p.eta])).toEqual([[1, 45], [3, 7]]);
  });

  it("l'elenco delle modifiche dice chi, che cosa e se è partita da una segnalazione o fatta a mano", async () => {
    expect((await correggi([{ campo: "deduzioni", prima: 40, dopo: 41 }], { motivo: "Riletto" })).status).toBe(200);
    const elenco = async (q: string) =>
      (await (
        await fetch(`${api}/admin/modifiche?q=${encodeURIComponent(q)}`, { headers: { Authorization: `Bearer ${token}` } })
      ).json()) as ModificheElenco;

    const { data, pagination } = await elenco(String(ID));
    expect(pagination.total).toBe(4);
    expect(data[0]).toMatchObject({
      id_fuoco: ID, nome_fuoco: "GIOVANNI TONIO", campo: "deduzioni", prima: "40", dopo: "41", motivo: "Riletto", redattore: "Dina", id_segnalazione: null,
    });
    expect(data.find((m) => m.campo === "mestiere")).toMatchObject({ prima: "Lanaiolo", dopo: "Speziale", id_segnalazione: expect.any(Number) });
    expect(data.find((m) => m.campo === "parente.3.eta")).toMatchObject({ id_fuoco: ID, prima: null, dopo: "7" });

    expect((await elenco("riletto")).data).toHaveLength(1);
    expect((await elenco("100%")).data).toHaveLength(0);
    // Le correzioni fatte con le migrazioni non hanno un redattore.
    expect((await elenco("BRUNELLESC")).data.every((m) => m.redattore === null)).toBe(true);
    expect((await fetch(`${api}/admin/modifiche`)).status).toBe(401);
  });

  it("se il valore è cambiato nel frattempo, anche solo di maiuscole: 409 e nessuna scrittura", async () => {
    const { valori, storico } = await leggi();
    const res = await correggi([
      { campo: "fortune", prima: valori.fortune, dopo: 999 },
      { campo: "nome", prima: String(valori.nome).toLowerCase(), dopo: "X" },
    ]);
    expect(res.status).toBe(409);
    expect(await leggi()).toMatchObject({ valori, storico });
  });

  it.each([
    ["una carta con lettere", { campo: "foglio", prima: 12, dopo: "12v" }],
    ["un nome vuoto", { campo: "nome", prima: "GIOVANNI TONIO", dopo: " " }],
    ["una voce che non esiste", { campo: "casa", prima: null, dopo: 99 }],
    ["un'età impossibile", { campo: "parente.1.eta", prima: 45, dopo: 450 }],
    ["un membro che non c'è", { campo: "parente.2.eta", prima: null, dopo: 3 }],
    ["un dato non modificabile", { campo: "serie", prima: null, dopo: 1 }],
    ["nessun cambiamento", { campo: "fortune", prima: 100, dopo: 100 }],
  ])("rifiuta %s", async (_caso, modifica) => {
    expect((await correggi([modifica])).status).toBe(400);
  });

  it("rifiuta senza motivo, o con la segnalazione di un altro fuoco", async () => {
    const modifica = { campo: "fortune", prima: 100, dopo: 120 };
    expect((await correggi([modifica], { motivo: " " })).status).toBe(400);
    const { id } = await SegnalazioneService.create({ id_fuoco: ALTRO, tipo: "altro", note: "x", email: "ada@example.org" }, undefined);
    expect((await correggi([modifica], { id_segnalazione: id })).status).toBe(400);
    expect((await leggi()).valori.fortune).toBe(100);
  });

  it("il pannello, che si rilegge da solo, non consuma il limite di richieste del sito", async () => {
    const sessione = () => fetch(`${api}/admin/sessione`, { headers: { Authorization: `Bearer ${token}` } });
    const stati = new Set<number>();
    for (let i = 0; i < 8; i++) {
      for (const r of await Promise.all(Array.from({ length: 40 }, sessione))) stati.add(r.status);
    }
    expect([...stati]).toEqual([200]);
  });

  it("un fuoco inesistente: 404", async () => {
    expect((await chiama({}, 999_999_999)).status).toBe(404);
  });
});
