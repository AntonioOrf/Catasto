import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { verificaSegreti } from "./segreti.js";

const produzione = (env: Record<string, string>) => () => verificaSegreti({ NODE_ENV: "production", ...env });

describe("verificaSegreti", () => {
  it("in produzione rifiuta ogni segreto di .env.prod.example", () => {
    const esempio = readFileSync(new URL("../../../.env.prod.example", import.meta.url), "utf8");
    const valore = /^SEGNALAZIONI_SALT=(.+)$/m.exec(esempio)?.[1] ?? "";
    expect(produzione({ SEGNALAZIONI_SALT: valore })).toThrow("SEGNALAZIONI_SALT");
  });

  it("indica la variabile da cambiare senza ripeterne il valore", () => {
    const avvio = produzione({ SEGNALAZIONI_SALT: " segreto_di_prova " });
    expect(avvio).toThrow(/SEGNALAZIONI_SALT/);
    expect(avvio).not.toThrow(/segreto_di_prova/);
  });

  it("accetta segreti propri, vuoti o assenti", () => {
    expect(produzione({ SEGNALAZIONI_SALT: "9f2c" })).not.toThrow();
    expect(produzione({ SEGNALAZIONI_SALT: "" })).not.toThrow();
    expect(produzione({})).not.toThrow();
  });

  it("fuori dalla produzione i valori di esempio restano utilizzabili", () => {
    expect(() => verificaSegreti({ NODE_ENV: "development", SEGNALAZIONI_SALT: "segreto_di_prova" })).not.toThrow();
  });
});
