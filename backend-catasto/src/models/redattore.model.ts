import { createHash, randomBytes } from "node:crypto";
import type { PoolConnection } from "mysql2/promise";
import type { OperazioneRedattore, Redattore, RedattoreRiga, Ruolo } from "@catasto/shared";
import pool from "../config/db.js";

/**
 * Nel database va solo l'hash. Basta SHA-256 senza salt perché il token è
 * casuale (32 byte), non una password scelta da una persona.
 */
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
const generaToken = () => randomBytes(32).toString("base64url");

/** Il pannello aperto fa una richiesta ogni 10 secondi: `ultimo_accesso` si scrive molto meno. */
const ACCESSO_OGNI_MS = 5 * 60 * 1000;
const segnati = new Map<number, number>();

type Db = Pick<PoolConnection, "query">;
export type RedattoreDb = Redattore & { attivo: boolean };

export class RedattoreModel {
  static async findByToken(token: string): Promise<Redattore | null> {
    // SELECT * perché durante un rilascio il codice può arrivare prima della
    // migrazione 032: senza `ruolo` il redattore è base, non un errore.
    const [rows]: any = await pool.query("SELECT * FROM redattori WHERE token_hash = ? AND attivo = 1", [hashToken(token)]);
    const r = rows[0];
    return r ? { id: r.id, nome: r.nome, ruolo: r.ruolo === "admin" ? "admin" : "base" } : null;
  }

  /** Un errore qui (colonna o permesso mancanti) non deve chiudere fuori nessuno. */
  static async segnaAccesso(id: number, ora = Date.now()): Promise<void> {
    if (ora - (segnati.get(id) ?? 0) < ACCESSO_OGNI_MS) return;
    segnati.set(id, ora);
    await pool
      .query("UPDATE redattori SET ultimo_accesso = NOW() WHERE id = ?", [id])
      .catch((error: Error) => console.warn("⚠️  Ultimo accesso non registrato:", error.message));
  }

  /** Il token si vede solo qui: dopo, nemmeno il database lo conosce. */
  static async crea(nome: string, ruolo: Ruolo = "base", db: Db = pool): Promise<Redattore & { token: string }> {
    const token = generaToken();
    const [result]: any = await db.query("INSERT INTO redattori (nome, ruolo, token_hash) VALUES (?, ?, ?)", [
      nome,
      ruolo,
      hashToken(token),
    ]);
    return { id: result.insertId as number, nome, ruolo, token };
  }

  /** false se il redattore non esiste o era già revocato. */
  static async revoca(id: number): Promise<boolean> {
    const [result]: any = await pool.query("UPDATE redattori SET attivo = 0 WHERE id = ? AND attivo = 1", [id]);
    return result.affectedRows > 0;
  }

  /** false se il redattore non esiste o è revocato. */
  static async cambiaRuolo(id: number, ruolo: Ruolo): Promise<boolean> {
    const [result]: any = await pool.query("UPDATE redattori SET ruolo = ? WHERE id = ? AND attivo = 1", [ruolo, id]);
    return result.affectedRows > 0;
  }

  static async elenco(): Promise<RedattoreRiga[]> {
    const [rows]: any = await pool.query(
      `SELECT r.id, r.nome, r.ruolo, r.attivo, r.created_at, r.ultimo_accesso,
              COALESCE(m.decisioni, 0) AS decisioni, COALESCE(m.correzioni, 0) AS correzioni,
              m.id_redattore IS NULL AS eliminabile
       FROM redattori r
       LEFT JOIN (
         SELECT id_redattore, SUM(entita = 'segnalazione') AS decisioni, SUM(entita IN ('fuoco', 'parente')) AS correzioni
         FROM modifiche WHERE id_redattore IS NOT NULL GROUP BY id_redattore
       ) m ON m.id_redattore = r.id
       ORDER BY r.attivo DESC, r.nome, r.id`,
    );
    return rows.map((r: any) => ({
      ...r,
      attivo: Boolean(r.attivo),
      decisioni: Number(r.decisioni),
      correzioni: Number(r.correzioni),
      eliminabile: Boolean(r.eliminabile),
    }));
  }

  /** Le ultime operazioni sugli accessi, le più recenti prima. */
  static async storia(limit: number): Promise<OperazioneRedattore[]> {
    const [rows]: any = await pool.query(
      `SELECT m.id, COALESCE(m.etichetta, m.chiave) AS redattore, m.campo, m.valore_prima AS prima, m.valore_dopo AS dopo,
              r.nome AS autore, m.created_at
       FROM modifiche m LEFT JOIN redattori r ON r.id = m.id_redattore
       WHERE m.entita = 'redattore' ORDER BY m.created_at DESC, m.id DESC LIMIT ?`,
      [limit],
    );
    return rows;
  }

  /**
   * Blocca il redattore indicato e tutti gli admin attivi, sempre nello stesso
   * ordine: due admin che si declassano a vicenda passano uno alla volta.
   */
  static async bloccaConAdmin(db: Db, id: number): Promise<RedattoreDb[]> {
    const [rows]: any = await db.query(
      "SELECT id, nome, ruolo, attivo FROM redattori WHERE id = ? OR (ruolo = 'admin' AND attivo = 1) ORDER BY id FOR UPDATE",
      [id],
    );
    return rows.map((r: any) => ({ ...r, attivo: Boolean(r.attivo) }));
  }

  static async salva(db: Db, r: RedattoreDb): Promise<void> {
    await db.query("UPDATE redattori SET nome = ?, ruolo = ?, attivo = ? WHERE id = ?", [r.nome, r.ruolo, r.attivo, r.id]);
  }

  /** false se il registro lo cita come autore: lì il nome serve ancora. */
  static async elimina(db: Db, id: number): Promise<boolean> {
    const [result]: any = await db.query(
      "DELETE FROM redattori WHERE id = ? AND NOT EXISTS (SELECT 1 FROM modifiche WHERE id_redattore = ?)",
      [id, id],
    );
    return result.affectedRows > 0;
  }

  /** Token nuovo al posto del precedente, che smette subito di valere; riattiva un sospeso. */
  static async rigeneraToken(db: Db, id: number): Promise<string> {
    const token = generaToken();
    await db.query("UPDATE redattori SET token_hash = ?, attivo = 1 WHERE id = ?", [hashToken(token), id]);
    return token;
  }
}
