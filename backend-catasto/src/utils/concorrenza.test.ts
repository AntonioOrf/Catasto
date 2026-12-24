import { describe, expect, it } from "vitest";
import { limitaConcorrenza } from "./concorrenza.js";

/** Lavoro che resta in corso finché non viene chiuso a mano. */
const lavoro = () => {
  let fine!: (errore?: Error) => void;
  let avviato = false;
  const promessa = new Promise<void>((resolve, reject) => {
    fine = (errore) => (errore ? reject(errore) : resolve());
  });
  return { esegui: () => ((avviato = true), promessa), fine, avviato: () => avviato };
};
const attendi = () => new Promise((resolve) => setImmediate(resolve));

describe("limitaConcorrenza", () => {
  it("oltre il massimo si aspetta il proprio turno, anche dopo un errore", async () => {
    const esegui = limitaConcorrenza(1, 5);
    const [a, b, c] = [lavoro(), lavoro(), lavoro()];
    const primo = esegui(a.esegui);
    const secondo = esegui(b.esegui);
    const terzo = esegui(c.esegui);
    await attendi();
    expect([a, b, c].map((l) => l.avviato())).toEqual([true, false, false]);

    a.fine(new Error("query fallita"));
    await expect(primo).rejects.toThrow("query fallita");
    await attendi();
    expect([b, c].map((l) => l.avviato())).toEqual([true, false]);

    b.fine();
    c.fine();
    await Promise.all([secondo, terzo]);
    await expect(esegui(async () => "libero")).resolves.toBe("libero");
  });

  it("con la coda piena rifiuta subito con un 503", async () => {
    const esegui = limitaConcorrenza(1, 1);
    const [a, b] = [lavoro(), lavoro()];
    const inCorso = [esegui(a.esegui), esegui(b.esegui)];
    await expect(esegui(async () => {})).rejects.toMatchObject({ status: 503 });
    a.fine();
    b.fine();
    await Promise.all(inCorso);
  });
});
