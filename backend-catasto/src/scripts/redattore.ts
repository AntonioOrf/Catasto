/**
 * Accessi della redazione al pannello /admin.
 *
 * `npm run db:redattore -w catasto-backend -- aggiungi "Nome Cognome"`
 * `npm run db:redattore -w catasto-backend -- elenco`
 * `npm run db:redattore -w catasto-backend -- revoca <id>`
 *
 * Serve l'utente completo del database: quello limitato dei siti legge
 * `redattori` ma non la modifica, così il sito non può creare accessi.
 */
import pool from "../config/db.js";
import { RedattoreModel } from "../models/redattore.model.js";

const USO = 'Uso: db:redattore -- aggiungi "Nome Cognome" | elenco | revoca <id>';

async function main([comando, argomento, ...resto]: string[]): Promise<void> {
  if (resto.length > 0) throw new Error(`Troppi argomenti: il nome va fra virgolette. ${USO}`);

  if (comando === "aggiungi") {
    const nome = argomento?.trim();
    if (!nome || nome.length > 100) throw new Error(`Nome mancante o oltre 100 caratteri. ${USO}`);
    const { id, token } = await RedattoreModel.crea(nome);
    console.log(`✅ ${nome} (id ${id}). Il token si vede solo ora, va consegnato in modo riservato:\n\n${token}\n`);
    return;
  }
  if (comando === "elenco") {
    for (const r of await RedattoreModel.elenco()) {
      console.log(`${r.id}\t${r.attivo ? "attivo" : "revocato"}\t${r.nome}`);
    }
    return;
  }
  if (comando === "revoca") {
    if (!/^\d{1,10}$/.test(argomento ?? "")) throw new Error(`Id non valido. ${USO}`);
    if (!(await RedattoreModel.revoca(Number(argomento)))) {
      throw new Error(`Nessun redattore attivo con id ${argomento}`);
    }
    console.log(`✅ Redattore ${argomento} revocato: il suo token non vale più.`);
    return;
  }
  throw new Error(USO);
}

main(process.argv.slice(2))
  .catch((error) => {
    console.error(`❌ ${(error as Error).message}`);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
