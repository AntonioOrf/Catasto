import type { PoolConnection } from "mysql2/promise";
import pool from "../config/db.js";

/** Esegue `work` in una transazione; rollback automatico se lancia. */
export async function inTransazione<T>(work: (db: PoolConnection) => Promise<T>): Promise<T> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
