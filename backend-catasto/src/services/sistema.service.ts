import { readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { StatoSistema } from "@catasto/shared";
import pool from "../config/db.js";
import { parseSharedState } from "../config/shared-state.js";
import { visitatoriStimati } from "./statistiche.service.js";

/** src/services e dist stanno a distanze diverse da migrations/; su Vercel la cartella non c'è. */
async function fileMigrazioni(): Promise<string[] | null> {
  const qui = path.dirname(fileURLToPath(import.meta.url));
  for (const relativo of ["../migrations", "../../migrations"]) {
    const file = await readdir(path.resolve(qui, relativo)).catch(() => []);
    const sql = file.filter((f) => f.endsWith(".sql"));
    if (sql.length > 0) return sql.sort();
  }
  return null;
}

export class SistemaService {
  static async stato(env: NodeJS.ProcessEnv = process.env): Promise<StatoSistema> {
    const inizio = performance.now();
    const [[db]]: any = await pool.query("SELECT VERSION() AS versione");
    const risposta_ms = Math.round(performance.now() - inizio);
    const [[righe], file]: [any, string[] | null] = await Promise.all([
      pool.query("SELECT name FROM schema_migrations ORDER BY name"),
      fileMigrazioni(),
    ]);
    const applicate: string[] = righe.map((r: any) => r.name);
    const stato = parseSharedState(env.SHARED_STATE);
    const vercel = Boolean(env.VERCEL);
    // Mai i valori: solo se ci sono.
    return {
      versione: (env.VERCEL_GIT_COMMIT_SHA || env.COMMIT_SHA || "").slice(0, 7) || null,
      piattaforma: vercel ? "Vercel" : "Server",
      database: { versione: db.versione, risposta_ms },
      migrazioni: {
        applicate: applicate.length,
        ultima: applicate.at(-1) ?? null,
        mancanti: file?.filter((f) => !applicate.includes(f)) ?? null,
      },
      configurazione: [
        {
          nome: "SEGNALAZIONI_SALT",
          ok: Boolean(env.SEGNALAZIONI_SALT),
          nota: env.SEGNALAZIONI_SALT ? "Impostato" : "Manca: il limite di segnalazioni per mittente non funziona",
        },
        {
          nome: "SHARED_STATE",
          ok: vercel ? stato === "mysql" : stato !== "memory",
          nota: `${stato}${vercel && stato !== "mysql" ? ": su Vercel serve mysql" : !vercel && stato === "memory" ? ": le correzioni fatte dall'altro sito arrivano in ritardo" : ""}`,
        },
        { nome: "CORS_ORIGIN", ok: true, nota: env.CORS_ORIGIN ? "Impostato" : "Non impostato: l'API pubblica risponde a qualunque sito" },
        {
          nome: "VISITATORI_STIMATI",
          ok: true,
          nota: visitatoriStimati(env) ? "Accesa" : "Spenta: in attesa della conferma sulla privacy",
        },
      ],
    };
  }
}
