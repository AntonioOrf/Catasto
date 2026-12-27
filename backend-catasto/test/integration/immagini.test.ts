import "./env.js";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { SEGNALAZIONE_LIMITS, type SegnalazioneCreata, type SegnalazioneDettaglio } from "@catasto/shared";
import pool from "../../src/config/db.js";
import { RedattoreModel } from "../../src/models/redattore.model.js";
import { SegnalazioneModel } from "../../src/models/segnalazione.model.js";
import { jpegDiProva } from "../fixtures/jpeg.js";

const { default: app } = await import("../../src/app.js");

let server: Server;
let api: string;
let token: string;

beforeAll(async () => {
  server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  api = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api`;
  ({ token } = await RedattoreModel.crea("Carla"));
});
afterAll(async () => {
  await new Promise((r) => server.close(r));
  await pool.end();
});

const segnala = (corpo: object) =>
  fetch(`${api}/segnalazioni`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id_fuoco: null, tipo: "altro", note: "prova", email: "ada@example.org", ...corpo }),
  });
const admin = (percorso: string, init: RequestInit = {}) =>
  fetch(`${api}/admin${percorso}`, { ...init, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` } });

describe("immagine allegata", () => {
  it("al limite di peso arriva intera alla redazione, e sparisce con la decisione", async () => {
    const jpeg = jpegDiProva({ byte: SEGNALAZIONE_LIMITS.immagine });
    const res = await segnala({ immagine: jpeg.toString("base64") });
    expect(res.status).toBe(201);
    const { id, immagine_scartata } = (await res.json()) as SegnalazioneCreata;
    expect(immagine_scartata).toBe(false);

    expect((await fetch(`${api}/admin/segnalazioni/${id}/immagine`)).status).toBe(401);
    const servita = await admin(`/segnalazioni/${id}/immagine`);
    expect(servita.headers.get("content-type")).toBe("image/jpeg");
    expect(Buffer.from(await servita.arrayBuffer()).equals(jpeg)).toBe(true);

    await admin(`/segnalazioni/${id}`, { method: "PATCH", body: JSON.stringify({ stato: "respinta", stato_atteso: "nuova" }) });
    expect((await admin(`/segnalazioni/${id}/immagine`)).status).toBe(404);
    const { data } = (await (await admin(`/segnalazioni/${id}`)).json()) as { data: SegnalazioneDettaglio };
    expect(data.immagine).toBe(false);
  });

  it("oltre il tetto non si salva", async () => {
    const { id } = (await (await segnala({ note: "senza spazio" })).json()) as SegnalazioneCreata;
    expect(await SegnalazioneModel.salvaImmagine(id!, jpegDiProva({ byte: 2000 }), 1999)).toBe(false);
    expect(await SegnalazioneModel.findImmagine(id!)).toBeNull();
  });

  it("rifiuta ciò che non è un JPEG", async () => {
    const res = await segnala({ immagine: Buffer.from("<script>").toString("base64") });
    expect(res.status).toBe(400);
  });

  it("senza email rifiuta", async () => {
    const res = await segnala({ email: undefined });
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: "Indica un indirizzo email valido" });
  });

  it("solo l'invio di una segnalazione accetta corpi grandi", async () => {
    const res = await fetch(`${api}/catasto/query`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ x: "a".repeat(70 * 1024) }),
    });
    expect(res.status).toBe(413);
  });
});
