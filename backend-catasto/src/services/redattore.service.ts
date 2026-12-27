import type { PoolConnection } from "mysql2/promise";
import type { RedattoreConToken, RedattoriElenco, RedattorePatch, Ruolo } from "@catasto/shared";
import { ModificheModel, type Autore } from "../models/modifiche.model.js";
import { RedattoreModel, type RedattoreDb } from "../models/redattore.model.js";
import { inTransazione } from "../utils/transazione.js";
import { HttpError, ValidationError } from "../utils/validation.js";

const STORIA_MAX = 100;

const registra = (db: PoolConnection, r: { id: number; nome: string }, campo: string, prima: string | null, dopo: string | null, autore: Autore) =>
  ModificheModel.registra(db, { entita: "redattore", chiave: r.id, etichetta: r.nome, campo, prima, dopo, autore });

/**
 * Esegue un'operazione con le righe bloccate. L'autore deve essere ancora un
 * admin attivo dopo il blocco e non può declassarsi o sospendersi: così ne
 * resta sempre almeno uno, senza contarli.
 */
const comeAdmin = <T>(id: number, autore: Autore, lavoro: (db: PoolConnection, r: RedattoreDb) => Promise<T>): Promise<T> =>
  inTransazione(async (db) => {
    const righe = await RedattoreModel.bloccaConAdmin(db, id);
    const chi = righe.find((r) => r.id === autore.idRedattore);
    if (!chi?.attivo || chi.ruolo !== "admin") throw new HttpError(403, "Operazione riservata agli admin");
    const redattore = righe.find((r) => r.id === id);
    if (!redattore) throw new HttpError(404, "Redattore non trovato");
    return lavoro(db, redattore);
  });

export class RedattoreService {
  static async elenco(): Promise<RedattoriElenco> {
    const [data, storia] = await Promise.all([RedattoreModel.elenco(), RedattoreModel.storia(STORIA_MAX)]);
    return { data, storia };
  }

  static crea(nome: string, ruolo: Ruolo, autore: Autore): Promise<RedattoreConToken> {
    return comeAdmin(autore.idRedattore, autore, async (db) => {
      const { token, ...redattore } = await RedattoreModel.crea(nome, ruolo, db);
      await registra(db, redattore, "creazione", null, ruolo, autore);
      return { redattore, token };
    });
  }

  static aggiorna(id: number, patch: RedattorePatch, autore: Autore): Promise<void> {
    return comeAdmin(id, autore, async (db, prima) => {
      const dopo = { ...prima, ...patch };
      if (id === autore.idRedattore && (dopo.ruolo !== prima.ruolo || dopo.attivo !== prima.attivo)) {
        throw new ValidationError("Non puoi cambiare il tuo ruolo né sospenderti: deve farlo un altro admin");
      }
      await RedattoreModel.salva(db, dopo);
      for (const campo of ["nome", "ruolo", "attivo"] as const) {
        if (dopo[campo] !== prima[campo]) await registra(db, dopo, campo, String(prima[campo]), String(dopo[campo]), autore);
      }
    });
  }

  static nuovoToken(id: number, autore: Autore): Promise<RedattoreConToken> {
    return comeAdmin(id, autore, async (db, { attivo, ...redattore }) => {
      const token = await RedattoreModel.rigeneraToken(db, id);
      await registra(db, redattore, "token", null, null, autore);
      if (!attivo) await registra(db, redattore, "attivo", "false", "true", autore);
      return { redattore, token };
    });
  }

  static elimina(id: number, autore: Autore): Promise<void> {
    return comeAdmin(id, autore, async (db, redattore) => {
      if (id === autore.idRedattore) throw new ValidationError("Non puoi eliminare il tuo accesso: deve farlo un altro admin");
      if (!(await RedattoreModel.elimina(db, id))) {
        throw new HttpError(409, "Ha già lavorato nel pannello e il registro lo cita: si può solo sospendere");
      }
      await registra(db, redattore, "eliminazione", redattore.ruolo, null, autore);
    });
  }
}
