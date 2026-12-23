/**
 * Prepara il CSV dei toponimi georeferenziati per `repetti:abbina --punti`:
 *
 * - RETORE, Repertorio Toponomastico Regionale (Regione Toscana, CC BY): il
 *   file `RETORE.dbf` dello shapefile, tolti i corsi d'acqua;
 * - facoltativo, gli edifici di culto di Wikidata (CC0), CSV con le colonne
 *   `l` (nome) e `c` (`Point(lng lat)`).
 *
 * Indirizzi e query sono in docs/backend.md § 11.3.
 *
 * npm run toponimi:punti -w catasto-backend -- RETORE.dbf punti.csv [wikidata.csv]
 */
import { createReadStream } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { parseCsv } from "../utils/csv.js";
import { leggiDbf } from "../utils/dbf.js";
import { normalizzaNome } from "../utils/repetti.js";
import { gaussBoagaAWgs84, scriviToponimi, type Toponimo } from "../utils/toponimi.js";

/** Lo stesso luogo nelle fonti di RETORE: catasti storici, IGM, carta tecnica, catasto moderno. */
const CAMPI_NOME = ["cst_top", "cst_top2", "cst_top3", "igm_top", "ctr_top", "cat_top"];
const TIPO_CHIESA = "1005";
const TIPO_CORSO_ACQUA = "1010";

async function leggiRetore(file: string): Promise<Toponimo[]> {
  const punti: Toponimo[] = [];
  const campi = [...CAMPI_NOME, "tipo", "codtipo", "x", "y"];
  for await (const r of leggiDbf(createReadStream(file, { highWaterMark: 1 << 22 }), campi)) {
    if (r.tipo === "IDRONIMO" || r.codtipo === TIPO_CORSO_ACQUA) continue;
    const [est, nord] = [Number(r.x), Number(r.y)];
    if (!(est > 0 && nord > 0)) continue;
    const nomi = new Map(CAMPI_NOME.map((c) => r[c]).filter((n) => n && n !== "-").map((n) => [normalizzaNome(n), n]));
    nomi.delete("");
    const punto = gaussBoagaAWgs84(est, nord);
    for (const nome of nomi.values()) punti.push({ nome, ...punto, fonte: "RETORE", chiesa: r.codtipo === TIPO_CHIESA });
  }
  return punti;
}

async function leggiWikidata(file: string): Promise<Toponimo[]> {
  const [intestazione, ...righe] = parseCsv(await readFile(file, "utf8"));
  const [nome, coordinate] = [intestazione.indexOf("l"), intestazione.indexOf("c")];
  if (nome < 0 || coordinate < 0) throw new Error("CSV di Wikidata: attese le colonne l e c");
  return righe.flatMap((r) => {
    const m = r[coordinate].match(/^Point\(([-\d.]+) ([-\d.]+)\)$/i);
    return m ? [{ nome: r[nome], lat: Number(m[2]), lng: Number(m[1]), fonte: "Wikidata", chiesa: true }] : [];
  });
}

async function main(): Promise<void> {
  const [retore, uscita, wikidata] = process.argv.slice(2);
  if (!retore || !uscita) {
    console.error("Uso: npm run toponimi:punti -w catasto-backend -- RETORE.dbf punti.csv [wikidata.csv]");
    process.exit(2);
  }
  const daRetore = await leggiRetore(retore);
  const daWikidata = wikidata ? await leggiWikidata(wikidata) : [];
  await writeFile(uscita, scriviToponimi([...daRetore, ...daWikidata]), "utf8");
  console.error(`✅ ${daRetore.length} nomi da RETORE, ${daWikidata.length} da Wikidata in ${uscita}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
