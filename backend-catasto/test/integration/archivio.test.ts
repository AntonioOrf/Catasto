import "./env.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import pool from "../../src/config/db.js";
import { ArchivioModel } from "../../src/models/archivio.model.js";
import { startApp } from "./app.js";

let app: Awaited<ReturnType<typeof startApp>>;
beforeAll(async () => {
  app = await startApp();
});
afterAll(async () => {
  await app.close();
  await pool.end();
});

describe("volumi sul Portale Archivi Nazionali (migrazione 009)", () => {
  it("la migrazione carica tutti i volumi digitalizzati", async () => {
    const [[{ n }]]: any = await pool.query("SELECT COUNT(*) AS n FROM archivio_nazionale_volumi");
    expect(Number(n)).toBe(91);
  });

  it("risolve l'id ICAR nel manifest e nella scheda del nuovo portale", async () => {
    const volume = await ArchivioModel.findVolume("2722325");
    expect(volume?.unitaArchivistica).toBe("21333984");
    expect(volume?.manifestUrl).toMatch(/\/manifest\/436CA6660E754D5882AA152078C1AAA7$/);
    expect(await ArchivioModel.findVolume("1")).toBeNull();
  });

  it("GET /scheda/:id rimanda alla scheda del volume, o alla home se non mappato", async () => {
    const mappato = await fetch(`${app.base}/scheda/2722325`, { redirect: "manual" });
    expect(mappato.status).toBe(302);
    expect(mappato.headers.get("location")).toBe(
      "https://archivinazionali.cultura.gov.it/it/unita-archivistica/-/ua/view/21333984",
    );

    const sconosciuto = await fetch(`${app.base}/scheda/1`, { redirect: "manual" });
    expect(sconosciuto.headers.get("location")).toBe("https://archivinazionali.cultura.gov.it/it/");

    expect((await fetch(`${app.base}/scheda/abc`, { redirect: "manual" })).status).toBe(400);
  });
});
