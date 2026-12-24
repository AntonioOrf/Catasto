import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { verificaSegreti } from "./segreti.js";

const produzione = (env: Record<string, string>) => () => verificaSegreti({ NODE_ENV: "production", ...env });

describe("verificaSegreti", () => {
  it("in produzione rifiuta ogni segreto di .env.prod.example", () => {
    const esempio = readFileSync(new URL("../../../.env.prod.example", import.meta.url), "utf8");
    for (const nome of ["ADMIN_TOKEN", "SEGNALAZIONI_SALT"]) {
      const valore = new RegExp(`^${nome}=(.+)$`, "m").exec(esempio)?.[1] ?? "";
      expect(produzione({ [nome]: valore })).toThrow(nome);
    }
  });

  it("elenca tutte le variabili da cambiare senza ripeterne il valore", () => {
    const avvio = produzione({ ADMIN_TOKEN: "token_moderazione_segreto", MODERAZIONE_SECRET: " stringa_casuale_lunga " });
    expect(avvio).toThrow(/ADMIN_TOKEN, MODERAZIONE_SECRET/);
    expect(avvio).not.toThrow(/token_moderazione_segreto/);
  });

  it("accetta segreti propri, vuoti o assenti", () => {
    expect(produzione({ ADMIN_TOKEN: "9f2c", MODERAZIONE_SECRET: "" })).not.toThrow();
  });

  it("fuori dalla produzione i valori di esempio restano utilizzabili", () => {
    expect(() => verificaSegreti({ NODE_ENV: "development", ADMIN_TOKEN: "token_moderazione_segreto" })).not.toThrow();
  });
});
