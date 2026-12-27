import type { PoolConnection } from "mysql2/promise";

/** Chi ha fatto la modifica: un redattore dal pannello, o chi ha aperto un link dell'email. */
export type Autore = { origine: "pannello"; idRedattore: number } | { origine: "email" };

export interface Modifica {
  entita: "fuoco" | "luogo" | "traduzione" | "segnalazione";
  chiave: string | number;
  etichetta?: string | null;
  campo: string;
  prima: string | null;
  dopo: string | null;
  motivo?: string | null;
  idSegnalazione?: number | null;
  autore: Autore;
}

/**
 * Unica scrittura sul registro `modifiche`, che è in sola aggiunta. Vuole la
 * connessione della transazione che cambia il dato: o restano tutti e due, o
 * nessuno.
 */
export class ModificheModel {
  static async registra(db: PoolConnection, m: Modifica): Promise<void> {
    await db.query(
      `INSERT INTO modifiche
        (entita, chiave, etichetta, campo, valore_prima, valore_dopo, motivo, origine, id_segnalazione, id_redattore)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        m.entita,
        String(m.chiave),
        m.etichetta ?? null,
        m.campo,
        m.prima,
        m.dopo,
        m.motivo ?? null,
        m.autore.origine,
        m.idSegnalazione ?? null,
        m.autore.origine === "pannello" ? m.autore.idRedattore : null,
      ],
    );
  }
}
