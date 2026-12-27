import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import express from "express";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";

vi.mock("../config/db.js", () => ({ default: {} }));

const findByToken = vi.hoisted(() => vi.fn());
vi.mock("../models/redattore.model.js", () => ({ RedattoreModel: { findByToken, segnaAccesso: async () => {} } }));

const { default: adminRoutes } = await import("../routes/admin.routes.js");
const { errorHandler } = await import("./error.middleware.js");

describe("accesso al pannello", () => {
  let server: Server;
  let sessione: string;

  beforeAll(async () => {
    const app = express();
    app.use(express.json());
    app.use("/api/admin", adminRoutes);
    app.use(errorHandler);
    server = app.listen(0);
    await new Promise((r) => server.once("listening", r));
    sessione = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/admin/sessione`;
  });
  afterAll(() => server.close());
  beforeEach(() => {
    findByToken.mockReset();
    findByToken.mockImplementation(async (t: string) => (t === "buono" ? { id: 3, nome: "Ada", ruolo: "base" } : null));
  });

  const accedi = (body: unknown) =>
    fetch(sessione, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

  it("scambia il token con un cookie che JavaScript non legge e gli altri siti non mandano", async () => {
    const res = await accedi({ token: " buono " });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ data: { id: 3, nome: "Ada", ruolo: "base" } });
    expect(res.headers.get("cache-control")).toBe("no-store");
    const cookie = res.headers.get("set-cookie")!;
    expect(cookie).toMatch(/^catasto_redattore=buono;/);
    for (const attributo of ["HttpOnly", "Secure", "SameSite=Strict", "Path=/api/admin", "Max-Age=2592000"]) {
      expect(cookie).toContain(attributo);
    }
  });

  it.each([[{ token: "sbagliato" }], [{ token: "" }], [{}], [{ token: 5 }]])("%j: 401 e nessun cookie", async (body) => {
    const res = await accedi(body);
    expect(res.status).toBe(401);
    expect(res.headers.get("set-cookie")).toBeNull();
  });

  it.each([
    ["cookie", { cookie: "altro=1; catasto_redattore=buono" }, 200],
    ["header", { authorization: "Bearer buono" }, 200],
    ["nessuna credenziale", {}, 401],
    ["cookie con token revocato", { cookie: "catasto_redattore=revocato" }, 401],
    ["cookie con nome simile", { cookie: "x_catasto_redattore=buono" }, 401],
    ["schema diverso", { authorization: "Basic buono" }, 401],
  ] as [string, Record<string, string>, number][])("%s: %3$s", async (_caso, headers, atteso) => {
    expect((await fetch(sessione, { headers })).status).toBe(atteso);
  });

  it("uscire cancella il cookie anche senza un accesso valido", async () => {
    const res = await fetch(sessione, { method: "DELETE" });
    expect(res.status).toBe(200);
    expect(res.headers.get("set-cookie")).toMatch(/^catasto_redattore=; Path=\/api\/admin; Expires=Thu, 01 Jan 1970/);
  });
});
