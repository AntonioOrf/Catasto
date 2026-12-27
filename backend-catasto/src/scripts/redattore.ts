/**
 * Accessi della redazione al pannello /admin.
 *
 * `npm run db:redattore -w catasto-backend -- aggiungi "Nome Cognome"`
 * `npm run db:redattore -w catasto-backend -- elenco`
 * `npm run db:redattore -w catasto-backend -- revoca <id>`
 * `npm run db:redattore -w catasto-backend -- riattiva <id>`
 * `npm run db:redattore -w catasto-backend -- ruolo <id> admin|base`
 *
 * Gli admin fanno lo stesso dal pannello. Qui si nomina il primo admin, e si
 * rientra se nessun admin ha più un token valido.
 */
import { RUOLI, type Ruolo } from "@catasto/shared";
import pool from "../config/db.js";
import { RedattoreModel } from "../models/redattore.model.js";

const USO = 'Uso: db:redattore -- aggiungi "Nome Cognome" | elenco | revoca <id> | riattiva <id> | ruolo <id> admin|base';

async function main([comando, argomento, valore, ...resto]: string[]): Promise<void> {
  if (resto.length > 0 || (valore !== undefined && comando !== "ruolo")) throw new Error(`Troppi argomenti: il nome va fra virgolette. ${USO}`);

  if (comando === "aggiungi") {
    const nome = argomento?.trim();
    if (!nome || nome.length > 100) throw new Error(`Nome mancante o oltre 100 caratteri. ${USO}`);
    const { id, token } = await RedattoreModel.crea(nome);
    console.log(`✅ ${nome} (id ${id}). Il token si vede solo ora, va consegnato in modo riservato:\n\n${token}\n`);
    return;
  }
  if (comando === "elenco") {
    for (const r of await RedattoreModel.elenco()) {
      console.log(`${r.id}\t${r.attivo ? "attivo" : "revocato"}\t${r.ruolo}\t${r.nome}`);
    }
    return;
  }
  if (comando !== "revoca" && comando !== "riattiva" && comando !== "ruolo") throw new Error(USO);
  if (!/^\d{1,10}$/.test(argomento ?? "")) throw new Error(`Id non valido. ${USO}`);
  if (comando === "riattiva") {
    const redattore = (await RedattoreModel.elenco()).find((r) => r.id === Number(argomento));
    if (!redattore) throw new Error(`Nessun redattore con id ${argomento}`);
    if (redattore.attivo) throw new Error(`${redattore.nome} è già attivo`);
    const token = await RedattoreModel.rigeneraToken(pool, redattore.id);
    console.log(`✅ ${redattore.nome} (id ${redattore.id}) riattivato. Il token si vede solo ora, va consegnato in modo riservato:\n\n${token}\n`);
    return;
  }
  if (comando === "ruolo") {
    if (!(RUOLI as readonly string[]).includes(valore ?? "")) throw new Error(`Ruolo non valido. ${USO}`);
    if (!(await RedattoreModel.cambiaRuolo(Number(argomento), valore as Ruolo))) {
      throw new Error(`Nessun redattore attivo con id ${argomento}`);
    }
    console.log(`✅ Redattore ${argomento}: ora è ${valore}.`);
    return;
  }
  if (!(await RedattoreModel.revoca(Number(argomento)))) {
    throw new Error(`Nessun redattore attivo con id ${argomento}`);
  }
  console.log(`✅ Redattore ${argomento} revocato: il suo token non vale più.`);
}

main(process.argv.slice(2))
  .catch((error) => {
    console.error(`❌ ${(error as Error).message}`);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
