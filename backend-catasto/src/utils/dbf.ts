/**
 * Lettura in streaming di un DBF (gli attributi di uno shapefile): solo i
 * campi richiesti, come testo. Il DBF di RETORE pesa quasi 900 MB e non va
 * caricato in memoria.
 */
export async function* leggiDbf(
  flusso: AsyncIterable<Buffer>,
  campi: string[],
  codifica: BufferEncoding = "utf8",
): AsyncGenerator<Record<string, string>> {
  let resto: Buffer = Buffer.alloc(0);
  let lunghezza = 0;
  let colonne: { nome: string; da: number; a: number }[] | null = null;

  for await (const pezzo of flusso) {
    resto = resto.length > 0 ? Buffer.concat([resto, pezzo]) : pezzo;
    if (!colonne) {
      if (resto.length < 32) continue;
      const inizioDati = resto.readUInt16LE(8);
      lunghezza = resto.readUInt16LE(10);
      if (resto.length < inizioDati) continue;
      colonne = [];
      // Un descrittore di 32 byte per campo, fino al terminatore 0x0D; il primo byte del record è il flag di cancellazione.
      for (let o = 32, da = 1; resto[o] !== 0x0d; o += 32) {
        const nome = resto.toString("latin1", o, o + 11).split("\0")[0];
        const a = da + resto[o + 16];
        if (campi.includes(nome)) colonne.push({ nome, da, a });
        da = a;
      }
      const mancanti = campi.filter((c) => !colonne!.some((k) => k.nome === c));
      if (mancanti.length > 0) throw new Error(`Campi mancanti nel DBF: ${mancanti.join(", ")}`);
      resto = resto.subarray(inizioDati);
    }
    let o = 0;
    for (; o + lunghezza <= resto.length; o += lunghezza) {
      // 0x1A chiude il file, "*" segna un record cancellato.
      if (resto[o] === 0x1a) return;
      if (resto[o] === 0x2a) continue;
      yield Object.fromEntries(colonne.map((c) => [c.nome, resto.toString(codifica, o + c.da, o + c.a).trim()]));
    }
    resto = resto.subarray(o);
  }
}
