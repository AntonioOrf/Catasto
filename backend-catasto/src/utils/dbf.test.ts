import { describe, expect, it } from "vitest";
import { leggiDbf } from "./dbf.js";

/** DBF minimo con campi di larghezza 10. */
function dbf(campi: string[], righe: { valori: string[]; cancellata?: boolean }[]): Buffer {
  const testata = Buffer.alloc(32 + campi.length * 32 + 1);
  testata.writeUInt32LE(righe.length, 4);
  testata.writeUInt16LE(testata.length, 8);
  testata.writeUInt16LE(1 + campi.length * 10, 10);
  campi.forEach((c, i) => {
    testata.write(c, 32 + i * 32, "latin1");
    testata[32 + i * 32 + 16] = 10;
  });
  testata[testata.length - 1] = 0x0d;
  const dati = righe.map((r) => Buffer.from((r.cancellata ? "*" : " ") + r.valori.map((v) => v.padEnd(10)).join("")));
  return Buffer.concat([testata, ...dati, Buffer.from([0x1a])]);
}

async function* aPezzi(b: Buffer, n: number): AsyncGenerator<Buffer> {
  for (let i = 0; i < b.length; i += n) yield b.subarray(i, i + n);
}

async function leggi(b: Buffer, campi: string[], pezzo: number) {
  const righe = [];
  for await (const r of leggiDbf(aPezzi(b, pezzo), campi)) righe.push(r);
  return righe;
}

describe("leggiDbf", () => {
  const file = dbf(["nome", "x", "y"], [
    { valori: ["Luciana", "1", "2"] },
    { valori: ["tolta", "0", "0"], cancellata: true },
    { valori: ["Marcialla", "3", "4"] },
  ]);

  it("legge i campi richiesti, salta i record cancellati, comunque sia spezzato il flusso", async () => {
    const attese = [{ nome: "Luciana", y: "2" }, { nome: "Marcialla", y: "4" }];
    for (const pezzo of [1, 7, 50, 10_000]) expect(await leggi(file, ["nome", "y"], pezzo)).toEqual(attese);
  });

  it("segnala i campi mancanti", async () => {
    await expect(leggi(file, ["nome", "z"], 100)).rejects.toThrow(/Campi mancanti nel DBF: z/);
  });
});
