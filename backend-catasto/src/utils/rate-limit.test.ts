import { afterEach, beforeEach, describe, expect, it } from "vitest";
import express from "express";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { createLimiter } from "./rate-limit.js";

describe("createLimiter", () => {
  let server: Server;
  beforeEach(async () => {
    const app = express();
    app.set("trust proxy", 1);
    app.use(createLimiter("prova", { limit: 1 }));
    app.get("/", (_req, res) => res.sendStatus(200));
    server = app.listen(0);
    await new Promise((resolve) => server.once("listening", resolve));
  });
  afterEach(() => new Promise((resolve) => server.close(resolve)));

  const status = async (ip: string) =>
    (await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`, { headers: { "X-Forwarded-For": ip } })).status;

  it("gli indirizzi IPv6 della stessa rete condividono il limite", async () => {
    expect(await status("2001:db8::1")).toBe(200);
    expect(await status("2001:db8::2")).toBe(429);
    expect(await status("2001:db8:1::1")).toBe(200);
  });

  it("gli IPv4 restano distinti, anche nella forma ::ffff:", async () => {
    expect(await status("::ffff:192.0.2.1")).toBe(200);
    expect(await status("::ffff:192.0.2.2")).toBe(200);
    expect(await status("192.0.2.1")).toBe(429);
  });
});
