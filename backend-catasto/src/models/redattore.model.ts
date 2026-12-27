import { createHash, randomBytes } from "node:crypto";
import type { Redattore } from "@catasto/shared";
import pool from "../config/db.js";

/**
 * Nel database va solo l'hash. Basta SHA-256 senza salt perché il token è
 * casuale (32 byte), non una password scelta da una persona.
 */
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export class RedattoreModel {
  static async findByToken(token: string): Promise<Redattore | null> {
    const [rows]: any = await pool.query("SELECT id, nome FROM redattori WHERE token_hash = ? AND attivo = 1", [
      hashToken(token),
    ]);
    return (rows[0] as Redattore) ?? null;
  }

  /** Il token si vede solo qui: dopo, nemmeno il database lo conosce. */
  static async crea(nome: string): Promise<Redattore & { token: string }> {
    const token = randomBytes(32).toString("base64url");
    const [result]: any = await pool.query("INSERT INTO redattori (nome, token_hash) VALUES (?, ?)", [
      nome,
      hashToken(token),
    ]);
    return { id: result.insertId as number, nome, token };
  }

  /** false se il redattore non esiste o era già revocato. */
  static async revoca(id: number): Promise<boolean> {
    const [result]: any = await pool.query("UPDATE redattori SET attivo = 0 WHERE id = ? AND attivo = 1", [id]);
    return result.affectedRows > 0;
  }

  static async elenco(): Promise<(Redattore & { attivo: boolean; created_at: Date })[]> {
    const [rows]: any = await pool.query("SELECT id, nome, attivo, created_at FROM redattori ORDER BY id");
    return rows.map((r: any) => ({ ...r, attivo: Boolean(r.attivo) }));
  }
}
