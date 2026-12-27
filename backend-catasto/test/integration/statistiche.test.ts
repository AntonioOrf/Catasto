import "./env.js";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { IndicatoreDati, Statistiche } from "@catasto/shared";
import pool from "../../src/config/db.js";
import { RedattoreModel } from "../../src/models/redattore.model.js";
import { SegnalazioneService } from "../../src/services/segnalazione.service.js";
import { giornoRoma } from "../../src/services/statistiche.service.js";

const { default: app } = await import("../../src/app.js");

let server: Server;
let api: string;
let admin: string;
let semplice: string;

beforeAll(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  api = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  admin = (await RedattoreModel.crea("Capo Conti", "admin")).token;
  semplice = (await RedattoreModel.crea("Base Conti")).token;
});
beforeEach(async () => {
  delete process.env.VISITATORI_STIMATI;
  for (const t of ["statistiche_giorno", "visitatori_giorno", "visitatori_sale"]) await pool.query(`DELETE FROM ${t}`);
});
afterAll(async () => {
  await new Promise((r) => server.close(r));
  await pool.end();
});

const invia = (corpo: unknown, browser = "Mozilla/5.0 Firefox/140") =>
  fetch(`${api}/visite`, {
    method: "POST",
    headers: { "Content-Type": "text/plain", "User-Agent": browser },
    body: typeof corpo === "string" ? corpo : JSON.stringify(corpo),
  });
const leggi = async (giorni = 7, token = admin) =>
  ((await (await fetch(`${api}/admin/statistiche?giorni=${giorni}`, { headers: { Authorization: `Bearer ${token}` } })).json()) as { data: Statistiche }).data;
const totale = (s: Statistiche, evento: string, valore = "") => s.sito.totali.find((t) => t.evento === evento && t.valore === valore);
const quante = async (tabella: string) => Number(((await pool.query(`SELECT COUNT(*) AS n FROM ${tabella}`)) as any)[0][0].n);
const VISITA = [{ evento: "visita" }, { evento: "pagina", valore: "/" }, { evento: "provenienza", valore: "unifi.it" }];

describe("visite", () => {
  it("si sommano per giorno; robot, testo libero e invii rotti non contano e non danno errore", async () => {
    const esiti = await Promise.all([
      ...Array.from({ length: 8 }, () => invia(VISITA)),
      invia([{ evento: "filtro", valore: "nome" }, { evento: "filtro", valore: "RUCELLAI" }]),
      invia(VISITA, "Googlebot/2.1"),
      invia("{rotto"),
      invia("x".repeat(20_000)),
    ]);
    expect(new Set(esiti.map((r) => r.status))).toEqual(new Set([204]));

    const s = await leggi();
    expect(totale(s, "visita")).toMatchObject({ attuale: 8, precedente: 0 });
    expect(totale(s, "provenienza", "unifi.it")!.attuale).toBe(8);
    expect(totale(s, "filtro", "nome")!.attuale).toBe(1);
    expect(s.sito).toMatchObject({ raccolta_dal: giornoRoma(), visitatori_attivi: false });
    expect(s.sito.serie).toEqual([{ giorno: giornoRoma(), visite: 8, visitatori: 0 }]);
    const [righe]: any = await pool.query("SELECT * FROM statistiche_giorno");
    expect(JSON.stringify(righe)).not.toContain("RUCELLAI");
  });

  it("confronta con il periodo precedente, lungo uguale", async () => {
    await pool.query(
      `INSERT INTO statistiche_giorno (giorno, evento, totale) VALUES
        (? - INTERVAL 6 DAY, 'visita', 1), (? - INTERVAL 7 DAY, 'visita', 20), (? - INTERVAL 13 DAY, 'visita', 300), (? - INTERVAL 14 DAY, 'visita', 4000)`,
      Array(4).fill(giornoRoma()),
    );
    expect(totale(await leggi(7), "visita")).toMatchObject({ attuale: 1, precedente: 320 });
    expect(totale(await leggi(30), "visita")).toMatchObject({ attuale: 4321, precedente: 0 });
    expect((await leggi(5)).giorni).toBe(30);
  });

  it("oltre 200 domini in un giorno i nuovi finiscono in «altro»", async () => {
    await pool.query(
      `INSERT INTO statistiche_giorno (giorno, evento, valore, totale) VALUES ${Array(200).fill("(?, 'provenienza', ?, 1)").join(", ")}`,
      Array.from({ length: 200 }, (_, i) => [giornoRoma(), `sito${i}.it`]).flat(),
    );
    await invia([{ evento: "provenienza", valore: "nuovo.it" }]);
    await invia([{ evento: "provenienza", valore: "sito7.it" }]);
    const s = await leggi();
    expect(totale(s, "provenienza", "nuovo.it")).toBeUndefined();
    expect(totale(s, "provenienza", "altro")!.attuale).toBe(1);
    expect(totale(s, "provenienza", "sito7.it")!.attuale).toBe(2);
  });
});

describe("visitatori stimati", () => {
  it("spenti non lasciano nulla nel database", async () => {
    await invia(VISITA);
    expect([await quante("visitatori_giorno"), await quante("visitatori_sale")]).toEqual([0, 0]);
  });

  it("accesi contano una volta lo stesso browser, e dei giorni passati cancellano hash e chiave", async () => {
    process.env.VISITATORI_STIMATI = "true";
    await pool.query("INSERT INTO visitatori_sale VALUES ('2026-01-01', 'vecchia')");
    await pool.query("INSERT INTO visitatori_giorno VALUES ('2026-01-01', 'vecchio')");
    await invia(VISITA);
    await invia(VISITA);
    await invia(VISITA, "Mozilla/5.0 Safari/600");
    expect(totale(await leggi(), "visitatore")!.attuale).toBe(2);
    expect([await quante("visitatori_giorno"), await quante("visitatori_sale")]).toEqual([2, 1]);
  });

  it("aprire le statistiche cancella i giorni passati anche senza nuove visite", async () => {
    await pool.query("INSERT INTO visitatori_giorno VALUES ('2026-01-01', 'vecchio')");
    await leggi();
    expect(await quante("visitatori_giorno")).toBe(0);
  });
});

describe("redazione e dati", () => {
  it("conta arrivi e decisioni; l'attività di ciascuno la vedono solo gli admin", async () => {
    const prima = await leggi();
    const [[fuoco]]: any = await pool.query("SELECT MIN(ID_Fuochi) AS id FROM fuochi");
    const { id } = await SegnalazioneService.create({ id_fuoco: Number(fuoco.id), tipo: "altro", note: "Statistiche", email: "ada@example.org" }, undefined);
    const aperta = await leggi();
    expect(aperta.redazione.in_attesa).toBe(prima.redazione.in_attesa + 1);
    expect(aperta.redazione.ricevute.attuale).toBe(prima.redazione.ricevute.attuale + 1);
    expect(aperta.redazione.piu_vecchia).not.toBeNull();

    const res = await fetch(`${api}/admin/segnalazioni/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${semplice}` },
      body: JSON.stringify({ stato: "respinta", stato_atteso: "nuova", nota_interna: "prova" }),
    });
    expect(res.status).toBe(200);
    const dopo = await leggi();
    expect(dopo.redazione.respinte.attuale).toBe(prima.redazione.respinte.attuale + 1);
    expect(dopo.redazione.ore_mediane).not.toBeNull();
    expect(dopo.redazione.per_redattore).toContainEqual({ nome: "Base Conti", decisioni: 1, correzioni: 0 });
    expect((await leggi(7, semplice)).redazione).not.toHaveProperty("per_redattore");
  });

  it("gli indicatori coincidono con i conteggi diretti", async () => {
    const res = await fetch(`${api}/admin/qualita`, { headers: { Authorization: `Bearer ${semplice}` } });
    const { data } = (await res.json()) as { data: IndicatoreDati[] };
    const [[eta]]: any = await pool.query("SELECT COUNT(*) AS n FROM parenti WHERE Eta IS NULL");
    const [[senza]]: any = await pool.query("SELECT COUNT(*) AS n FROM fuochi f WHERE NOT EXISTS (SELECT 1 FROM parenti p WHERE p.ID_FUOCO = f.ID_Fuochi)");
    const per = Object.fromEntries(data.map((d) => [d.chiave, d]));
    expect(per.eta).toMatchObject({ n: Number(eta.n), totale: await quante("parenti") });
    expect(per.membri).toMatchObject({ n: Number(senza.n), totale: await quante("fuochi") });
    expect(data.every((d) => d.n >= 0 && d.n <= d.totale)).toBe(true);
  });
});
