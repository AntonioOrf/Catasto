import type { PoolConnection } from "mysql2/promise";

/**
 * Copia vuota e temporanea di una tabella, con lo stesso nome: per questa sola
 * connessione nasconde quella vera. Dalla definizione e non con `LIKE` più
 * `RENAME`, perché TiDB non accetta ALTER TABLE su una tabella temporanea.
 */
export async function nascondiConTemporanea(db: PoolConnection, tabella: string): Promise<void> {
  const [[riga]]: any = await db.query(`SHOW CREATE TABLE \`${tabella}\``);
  await db.query(String(riga["Create Table"]).replace(/^CREATE TABLE/, "CREATE TEMPORARY TABLE"));
}
