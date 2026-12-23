/**
 * Confronta due CSV di `repetti:abbina` e scrive solo i luoghi che cambiano,
 * dai più spostati, con la posizione e la certezza di prima. Serve a rivedere
 * un nuovo abbinamento; il CSV vale anche per `db:import-luoghi` (le colonne in
 * più si ignorano), così una migrazione contiene soltanto le differenze.
 *
 * npm run repetti:differenze -w catasto-backend -- prima.csv dopo.csv [differenze.csv]
 */
import { readFile, writeFile } from "node:fs/promises";
import { formatCsvRow, parseCsv } from "../utils/csv.js";
import { COLONNE_DIFFERENZE, differenzeAbbinamenti, type RigaAbbinamento } from "../utils/differenze-luoghi.js";

async function leggi(file: string): Promise<{ colonne: string[]; righe: RigaAbbinamento[] }> {
  const [colonne, ...righe] = parseCsv(await readFile(file, "utf8"));
  return { colonne, righe: righe.map((r) => Object.fromEntries(colonne.map((c, i) => [c, r[i] ?? ""]))) };
}

async function main(): Promise<void> {
  const [filePrima, fileDopo, file] = process.argv.slice(2);
  if (!filePrima || !fileDopo) {
    console.error("Uso: npm run repetti:differenze -w catasto-backend -- prima.csv dopo.csv [differenze.csv]");
    process.exit(2);
  }
  const [prima, dopo] = [await leggi(filePrima), await leggi(fileDopo)];
  const differenze = differenzeAbbinamenti(prima.righe, dopo.righe);
  const colonne = [...COLONNE_DIFFERENZE, ...dopo.colonne];
  const csv = `${[colonne, ...differenze.map((r) => colonne.map((c) => r[c] ?? ""))].map((r) => formatCsvRow(r)).join("\n")}\n`;
  if (file) await writeFile(file, csv, "utf8");
  else process.stdout.write(csv);
  console.error(`✅ ${differenze.length} luoghi cambiati su ${dopo.righe.length}`);
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
