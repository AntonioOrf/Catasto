import "./env.js";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { ModificheElenco, RedattoreConToken, RedattoriElenco, StatoSistema } from "@catasto/shared";
import pool from "../../src/config/db.js";
import { RedattoreModel } from "../../src/models/redattore.model.js";

const { default: app } = await import("../../src/app.js");

let server: Server;
let base: string;
let admin: Awaited<ReturnType<typeof RedattoreModel.crea>>;
let semplice: typeof admin;

beforeAll(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/admin`;
  admin = await RedattoreModel.crea("Capo Prova", "admin");
  semplice = await RedattoreModel.crea("Base Prova");
});
afterAll(async () => {
  await new Promise((r) => server.close(r));
  await pool.end();
});

const chiama = (token: string, percorso: string, method = "GET", corpo?: object) =>
  fetch(`${base}${percorso}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: corpo && JSON.stringify(corpo),
  });
const elenco = async () => (await (await chiama(admin.token, "/redattori")).json()) as RedattoriElenco;
const crea = async (nome: string, ruolo = "base") =>
  ((await (await chiama(admin.token, "/redattori", "POST", { nome, ruolo })).json()) as { data: RedattoreConToken }).data;

describe("ruoli", () => {
  it.each([
    ["GET", "/redattori"],
    ["POST", "/redattori"],
    ["PATCH", "/redattori/1"],
    ["DELETE", "/redattori/1"],
    ["POST", "/redattori/1/token"],
    ["GET", "/sistema"],
    ["POST", "/cache"],
  ])("un redattore base non può: %s %s", async (metodo, percorso) => {
    expect((await chiama(semplice.token, percorso, metodo, metodo === "GET" ? undefined : { nome: "X", ruolo: "admin" })).status).toBe(403);
    expect((await chiama("sbagliato", percorso, metodo)).status).toBe(401);
  });

  it("un redattore base lavora su segnalazioni e statistiche", async () => {
    for (const p of ["/segnalazioni", "/modifiche", "/statistiche", "/qualita"]) {
      expect((await chiama(semplice.token, p)).status).toBe(200);
    }
  });
});

describe("gestione dei redattori", () => {
  it("crea, rinomina, sospende e riattiva con un token nuovo, e tutto resta nel registro", async () => {
    const { redattore, token } = await crea(" Vanni Prova ");
    expect(redattore).toMatchObject({ nome: "Vanni Prova", ruolo: "base" });
    expect((await chiama(token, "/sessione")).status).toBe(200);

    const cambia = (corpo: object) => chiama(admin.token, `/redattori/${redattore.id}`, "PATCH", corpo);
    expect((await cambia({ nome: "Vanni Rossi", ruolo: "admin" })).status).toBe(200);
    expect((await chiama(token, "/redattori")).status).toBe(200);

    expect((await cambia({ attivo: false })).status).toBe(200);
    expect((await chiama(token, "/sessione")).status).toBe(401);
    // Riattivare passa solo da un token nuovo.
    expect((await cambia({ attivo: true })).status).toBe(400);

    const nuovo = (await (await chiama(admin.token, `/redattori/${redattore.id}/token`, "POST")).json()) as { data: RedattoreConToken };
    expect((await chiama(token, "/sessione")).status).toBe(401);
    expect((await chiama(nuovo.data.token, "/sessione")).status).toBe(200);

    const { data, storia } = await elenco();
    expect(data.find((r) => r.id === redattore.id)).toMatchObject({ nome: "Vanni Rossi", ruolo: "admin", attivo: true, decisioni: 0 });
    expect(data.find((r) => r.id === redattore.id)!.ultimo_accesso).not.toBeNull();
    const sue = storia.filter((o) => o.redattore.startsWith("Vanni"));
    expect(sue.map((o) => o.campo).sort()).toEqual(["attivo", "attivo", "creazione", "nome", "ruolo", "token"]);
    expect(sue.every((o) => o.autore === "Capo Prova")).toBe(true);
    expect(JSON.stringify(await elenco())).not.toContain(nuovo.data.token);

    // Non è una correzione dei dati: «Dati modificati» non la mostra.
    const modifiche = (await (await chiama(admin.token, "/modifiche?q=Vanni%20Rossi")).json()) as ModificheElenco;
    expect(modifiche.data).toEqual([]);
  });

  it("elimina chi non ha mai lavorato: il token smette di valere e resta la storia", async () => {
    const { redattore, token } = await crea("Neri Prova");
    expect((await elenco()).data.find((r) => r.id === redattore.id)!.eliminabile).toBe(true);
    const elimina = () => chiama(admin.token, `/redattori/${redattore.id}`, "DELETE");
    expect((await elimina()).status).toBe(200);
    expect((await chiama(token, "/sessione")).status).toBe(401);
    expect((await elimina()).status).toBe(404);

    const { data, storia } = await elenco();
    expect(data.some((r) => r.id === redattore.id)).toBe(false);
    expect(storia.filter((o) => o.redattore === "Neri Prova").map((o) => o.campo).sort()).toEqual(["creazione", "eliminazione"]);
  });

  it("non elimina chi compare nel registro, nemmeno se sospeso, né se stessi", async () => {
    const { redattore, token } = await crea("Piero Prova", "admin");
    await chiama(token, "/redattori", "POST", { nome: "Creato da Piero", ruolo: "base" });
    await chiama(admin.token, `/redattori/${redattore.id}`, "PATCH", { attivo: false });
    expect((await chiama(admin.token, `/redattori/${redattore.id}`, "DELETE")).status).toBe(409);
    expect((await elenco()).data.find((r) => r.id === redattore.id)).toMatchObject({ attivo: false, eliminabile: false });

    const nuovo = await crea("Solo Prova", "admin");
    expect((await chiama(nuovo.token, `/redattori/${nuovo.redattore.id}`, "DELETE")).status).toBe(400);
  });

  it("un admin non si declassa e non si sospende, ma può rinominarsi", async () => {
    const io = (corpo: object) => chiama(admin.token, `/redattori/${admin.id}`, "PATCH", corpo);
    expect((await io({ ruolo: "base" })).status).toBe(400);
    expect((await io({ attivo: false })).status).toBe(400);
    expect((await io({ nome: "Capo Prova" })).status).toBe(200);
  });

  it("due admin che si declassano a vicenda insieme: uno resta admin", async () => {
    for (let giro = 0; giro < 5; giro += 1) {
      const [a, b] = [await crea(`A${giro}`, "admin"), await crea(`B${giro}`, "admin")];
      const declassa = (chi: RedattoreConToken, chiPerde: RedattoreConToken) =>
        chiama(chi.token, `/redattori/${chiPerde.redattore.id}`, "PATCH", { ruolo: "base" });
      const esiti = (await Promise.all([declassa(a, b), declassa(b, a)])).map((r) => r.status).sort();
      expect(esiti).toEqual([200, 403]);
    }
  });

  it("chi rigenera il proprio token resta collegato con quello nuovo", async () => {
    const { redattore, token } = await crea("Lapo Prova", "admin");
    const res = await chiama(token, `/redattori/${redattore.id}/token`, "POST");
    const nuovo = ((await res.json()) as { data: RedattoreConToken }).data.token;
    expect(res.headers.get("set-cookie")).toContain(`catasto_redattore=${nuovo};`);
    expect((await chiama(token, "/sessione")).status).toBe(401);
  });

  it.each([[{ nome: "", ruolo: "base" }], [{ nome: "X", ruolo: "capo" }], [{ nome: "x".repeat(101), ruolo: "base" }]])("creazione non valida %j: 400", async (corpo) => {
    expect((await chiama(admin.token, "/redattori", "POST", corpo)).status).toBe(400);
  });

  it("modifiche non valide: 400; redattore inesistente: 404", async () => {
    for (const corpo of [{}, { token_hash: "x" }, { ruolo: "capo" }]) {
      expect((await chiama(admin.token, `/redattori/${semplice.id}`, "PATCH", corpo)).status).toBe(400);
    }
    expect((await chiama(admin.token, "/redattori/99999999", "PATCH", { nome: "X" })).status).toBe(404);
  });
});

it("lo stato del sistema dice le migrazioni e non mostra i valori delle variabili", async () => {
  const testo = await (await chiama(admin.token, "/sistema")).text();
  const { data } = JSON.parse(testo) as { data: StatoSistema };
  expect(data.migrazioni).toMatchObject({ mancanti: [], ultima: "036_visitatori.sql" });
  if (process.env.SEGNALAZIONI_SALT) expect(testo).not.toContain(process.env.SEGNALAZIONI_SALT);
});
