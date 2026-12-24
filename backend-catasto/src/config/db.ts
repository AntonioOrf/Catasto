import mysql from "mysql2/promise";
import dotenv from "dotenv";
import { parseQueryTimeoutMs } from "./query-timeout.js";

dotenv.config({ quiet: true });

// Su Vercel ogni istanza della funzione ha il suo pool e le istanze possono
// essere molte: poche connessioni a testa per non esaurire quelle concesse
// dal database (TiDB Serverless ne limita il numero). Sovrascrivibile con
// DB_CONNECTION_LIMIT.
const connectionLimit = Number(process.env.DB_CONNECTION_LIMIT) || (process.env.VERCEL ? 5 : 50);

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 3306,
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
  waitForConnections: true,
  connectionLimit,
  // Le connessioni inattive di una funzione congelata vengono chiuse lato
  // server: meglio scartarle prima che riusarle già morte.
  maxIdle: process.env.VERCEL ? 1 : undefined,
  idleTimeout: 60_000,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
});

// Accodato prima della query di chi ha chiesto la connessione, quindi vale già
// per quella. Un database che non conosce la variabile resta senza limite.
const queryTimeoutMs = parseQueryTimeoutMs(process.env.DB_QUERY_TIMEOUT);
pool.pool.on("connection", (connection) => {
  connection.query(`SET SESSION max_execution_time = ${queryTimeoutMs}`, (error) => {
    if (error) console.warn("⚠️  Tempo massimo delle query non impostato:", error.message);
  });
});

// Test connection
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log("✅ Connesso al Database (Pool)");
    connection.release();
  } catch (err: any) {
    console.error("❌ Errore connessione iniziale DB:", err.message);
  }
})();

export default pool;
