import "./env.js";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { SegnalazioneDettaglio, SegnalazioniElenco } from "@catasto/shared";
import pool from "../../src/config/db.js";
import { RedattoreModel } from "../../src/models/redattore.model.js";
import { SegnalazioneService } from "../../src/services/segnalazione.service.js";

const { default: app } = await import("../../src/app.js");
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

let server: Server;
let base: string;
let token: string;
let idFuoco: number;

beforeAll(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/admin`;
  ({ token } = await RedattoreModel.crea("Ada"));
  const [[fuoco]]: any = await pool.query("SELECT MAX(ID_Fuochi) AS id FROM fuochi");
  idFuoco = Number(fuoco.id);
});
afterAll(async () => {
  await new Promise((r) => server.close(r));
  await pool.end();
});

const chiama = (percorso: string, init: RequestInit = {}, con = token) =>
  fetch(`${base}${percorso}`, {
    ...init,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${con}` },
  });
const leggi = async <T>(percorso: string) => (await (await chiama(percorso)).json()) as T;
const dettaglio = async (id: number) => (await leggi<{ data: SegnalazioneDettaglio }>(`/segnalazioni/${id}`)).data;
const decidi = (id: number, corpo: object) =>
  chiama(`/segnalazioni/${id}`, { method: "PATCH", body: JSON.stringify(corpo) });
const segnatura = async (valore: string, extra = {}) =>
  (await SegnalazioneService.create({ id_fuoco: idFuoco, tipo: "segnatura", valore_proposto: valore, ...extra }, undefined))!;
const pubblicata = async () => {
  const [rows]: any = await pool.query("SELECT segnatura FROM fuoco_segnature WHERE id_fuoco = ?", [idFuoco]);
  return rows[0]?.segnatura ?? null;
};

describe("accesso", () => {
  it("il comando crea un accesso che funziona, e la revoca lo chiude subito", async () => {
    const comando = (...args: string[]) =>
      execFileSync(process.execPath, ["--import", "tsx", "src/scripts/redattore.ts", ...args], {
        cwd: root,
        encoding: "utf8",
        env: process.env,
      });
    const uscita = comando("aggiungi", "Niccolò Prova");
    const nuovo = uscita.match(/^[\w-]{43}$/m)![0];
    const id = uscita.match(/\(id (\d+)\)/)![1];
    expect(await (await chiama("/sessione", {}, nuovo)).json()).toEqual({ data: { id: Number(id), nome: "Niccolò Prova" } });

    const [[riga]]: any = await pool.query("SELECT token_hash FROM redattori WHERE id = ?", [id]);
    expect(riga.token_hash).not.toContain(nuovo);

    comando("revoca", id);
    expect((await chiama("/sessione", {}, nuovo)).status).toBe(401);
    expect((await chiama("/sessione")).status).toBe(200);
  });

  it.each(["/segnalazioni", "/segnalazioni/1", "/sessione"])("%s senza token: 401", async (percorso) => {
    expect((await fetch(`${base}${percorso}`)).status).toBe(401);
  });

  it("le vecchie rotte con il token condiviso non ci sono più", async () => {
    const api = base.replace("/admin", "");
    expect((await fetch(`${api}/segnalazioni`)).status).toBe(404);
    expect((await fetch(`${api}/segnalazioni/1`, { method: "PATCH" })).status).toBe(404);
    expect((await fetch(`${api}/filters/cache/invalidate`, { method: "POST" })).status).toBe(404);
  });
});

describe("moderazione", () => {
  it("accettare una segnatura la pubblica, chiude le copie identiche e registra chi ha deciso", async () => {
    const prima = await segnatura("ASFi, Catasto 81, c. 10r", { note: "la prima" });
    const copia = await segnatura("ASFi, Catasto 81, c. 10r", { note: "ripetuta" });
    const diversa = await segnatura("ASFi, Catasto 81, c. 10R");

    const elenco = await leggi<SegnalazioniElenco>("/segnalazioni?stato=nuova&tipo=segnatura");
    const copie = Object.fromEntries(elenco.data.map((s) => [s.id, s.copie]));
    expect([copie[prima], copie[copia], copie[diversa]]).toEqual([1, 1, 0]);
    expect((await dettaglio(prima)).copie).toMatchObject([{ id: copia, note: "ripetuta" }]);

    const res = await decidi(prima, {
      stato: "accettata",
      stato_atteso: "nuova",
      nota_interna: "vista sulla carta",
      chiudi_copie: true,
    });
    expect(res.status).toBe(200);
    expect(await pubblicata()).toBe("ASFi, Catasto 81, c. 10r");

    const decisa = await dettaglio(prima);
    expect(decisa).toMatchObject({
      stato: "accettata",
      nota_interna: "vista sulla carta",
      copie: [],
      decisioni: [{ stato: "accettata", origine: "pannello", redattore: "Ada" }],
    });
    expect(decisa.decisa_at).not.toBeNull();
    expect(decisa.fuoco).toMatchObject({ id: idFuoco, segnatura_portata: "ASFi, Catasto 81, c. 10r" });
    expect(await dettaglio(copia)).toMatchObject({
      stato: "respinta",
      nota_interna: `Copia della segnalazione #${prima}`,
      decisioni: [{ stato: "respinta", redattore: "Ada" }],
    });
    expect((await dettaglio(diversa)).stato).toBe("nuova");

    // Ritirandola il fuoco resta senza: nessuna copia torna al suo posto.
    expect((await decidi(prima, { stato: "nuova", stato_atteso: "accettata" })).status).toBe(200);
    expect(await pubblicata()).toBeNull();
    const riaperta = await dettaglio(prima);
    expect(riaperta.decisa_at).toBeNull();
    expect(riaperta.decisioni.map((d) => d.stato)).toEqual(["nuova", "accettata"]);
    await decidi(diversa, { stato: "respinta", stato_atteso: "nuova" });
  });

  it("se un altro ha già deciso risponde 409 e non scrive nulla", async () => {
    const id = await segnatura("ASFi, Catasto 81, c. 20r");
    await decidi(id, { stato: "respinta", stato_atteso: "nuova" });
    const res = await decidi(id, { stato: "accettata", stato_atteso: "nuova", nota_interna: "tardi" });
    expect(res.status).toBe(409);
    expect(await dettaglio(id)).toMatchObject({ stato: "respinta", nota_interna: null });
    expect((await dettaglio(id)).decisioni).toHaveLength(1);
  });

  it("salvare solo la nota non è una decisione", async () => {
    const id = await segnatura("ASFi, Catasto 81, c. 30r");
    await decidi(id, { stato: "nuova", stato_atteso: "nuova", nota_interna: "da chiedere" });
    expect(await dettaglio(id)).toMatchObject({ stato: "nuova", nota_interna: "da chiedere", decisioni: [] });
    await decidi(id, { stato: "respinta", stato_atteso: "nuova" });
    expect((await dettaglio(id)).nota_interna).toBe("da chiedere");
  });

  it("il link dell'email resta nel registro senza un redattore", async () => {
    const id = await segnatura("ASFi, Catasto 81, c. 40r");
    await SegnalazioneService.updateStato(id, "respinta", { autore: { origine: "email" }, soloSeDaModerare: true });
    expect((await dettaglio(id)).decisioni).toMatchObject([{ stato: "respinta", origine: "email", redattore: null }]);
  });

  it("cerca nel testo prendendo % e _ alla lettera, e i conteggi seguono la ricerca", async () => {
    const id = await segnatura("Fondo 50%_prova");
    const trovate = await leggi<SegnalazioniElenco>(`/segnalazioni?q=${encodeURIComponent("50%_pr")}`);
    expect(trovate.data.map((s) => s.id)).toEqual([id]);
    expect(trovate.conteggi).toEqual({ nuova: 1, in_esame: 0, accettata: 0, respinta: 0 });
    expect(trovate.pagination.total).toBe(1);
    expect((await leggi<SegnalazioniElenco>(`/segnalazioni?q=${id}`)).data.map((s) => s.id)).toContain(id);
    expect((await leggi<SegnalazioniElenco>(`/segnalazioni?q=${encodeURIComponent("50%x")}`)).data).toEqual([]);
  });

  it("decisione incompleta: 400; segnalazione inesistente: 404", async () => {
    const id = await segnatura("ASFi, Catasto 81, c. 50r");
    expect((await decidi(id, { stato: "accettata" })).status).toBe(400);
    expect((await decidi(999_999_999, { stato: "accettata", stato_atteso: "nuova" })).status).toBe(404);
  });
});

describe("dati personali", () => {
  it("si cancellano 6 mesi dopo la decisione, non prima e non sulle segnalazioni aperte", async () => {
    const casi = {
      vecchia: ["accettata", "NOW() - INTERVAL 7 MONTH"],
      recente: ["respinta", "NOW() - INTERVAL 5 MONTH"],
      aperta: ["nuova", "NULL"],
    } as const;
    const id: Record<string, number> = {};
    for (const [nome, [stato, decisa]] of Object.entries(casi)) {
      const [r]: any = await pool.query(
        `INSERT INTO segnalazioni (tipo, note, email, ip_hash, stato, decisa_at, created_at, updated_at)
         VALUES ('altro', ?, 'a@example.org', REPEAT('a', 64), ?, ${decisa}, NOW() - INTERVAL 8 MONTH, NOW() - INTERVAL 7 MONTH)`,
        [nome, stato],
      );
      id[nome] = r.insertId;
    }
    await chiama("/segnalazioni");
    const [righe]: any = await pool.query(
      "SELECT note, email, ip_hash, updated_at < NOW() - INTERVAL 6 MONTH AS invariata FROM segnalazioni WHERE id IN (?)",
      [Object.values(id)],
    );
    const per = Object.fromEntries(righe.map((r: any) => [r.note, r]));
    expect(per.vecchia).toMatchObject({ email: null, ip_hash: null, invariata: 1 });
    expect(per.recente.email).toBe("a@example.org");
    expect(per.aperta.email).toBe("a@example.org");
  });
});

describe("registro delle correzioni già fatte (027)", () => {
  it("le registra solo se il nome corretto c'è, e una volta sola", async () => {
    const sql = await readFile(path.join(root, "migrations/027_redattori_modifiche.sql"), "utf8");
    const inserisci = sql.slice(sql.indexOf("INSERT INTO modifiche")).trim().replace(/;$/, "");
    await pool.query("DELETE FROM modifiche WHERE origine = 'migrazione'");
    const [presenti]: any = await pool.query("SELECT ID_Fuochi AS id, Nome_Fuoco AS nome FROM fuochi WHERE ID_Fuochi IN (7696, 55915)");
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const colonne = "ID_Fuochi, Nome_Fuoco";
      if (!presenti.some((p: any) => p.id === 7696)) {
        await conn.query(`INSERT INTO fuochi (${colonne}) VALUES (7696, 'FILIPPO BRUNELLESCO')`);
      } else await conn.query("UPDATE fuochi SET Nome_Fuoco = 'FILIPPO BRUNELLESCO' WHERE ID_Fuochi = 7696");
      if (!presenti.some((p: any) => p.id === 55915)) {
        await conn.query(`INSERT INTO fuochi (${colonne}) VALUES (55915, 'ALTRO NOME')`);
      } else await conn.query("UPDATE fuochi SET Nome_Fuoco = 'ALTRO NOME' WHERE ID_Fuochi = 55915");
      await conn.query(inserisci);
      await conn.query(inserisci);
      const [righe]: any = await conn.query(
        "SELECT chiave, valore_prima, valore_dopo, id_redattore FROM modifiche WHERE origine = 'migrazione' AND chiave IN ('7696','55915')",
      );
      expect(righe).toEqual([
        { chiave: "7696", valore_prima: "FILIPPO BRUNELLESC", valore_dopo: "FILIPPO BRUNELLESCO", id_redattore: null },
      ]);
    } finally {
      await conn.rollback();
      conn.release();
    }
  });
});
