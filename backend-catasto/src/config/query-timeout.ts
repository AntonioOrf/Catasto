/**
 * Tempo massimo di una SELECT, applicato dal database (`max_execution_time`).
 * Senza, una ricerca molto pesante continua anche se il client ha chiuso, e
 * poche richieste occupano tutte le connessioni del pool.
 */
export const DEFAULT_QUERY_TIMEOUT_S = 10;

/** `DB_QUERY_TIMEOUT` in secondi; vuota o non valida = default, 0 = nessun limite. */
export function parseQueryTimeoutMs(value: string | undefined): number {
  const trimmed = value?.trim();
  return (trimmed && /^\d{1,6}$/.test(trimmed) ? Number(trimmed) : DEFAULT_QUERY_TIMEOUT_S) * 1000;
}

/**
 * Limite proprio degli export: lo stream dura quanto il download, quindi un
 * client lento supererebbe quello normale. L'hint prevale sul valore di sessione.
 */
export const EXPORT_TIMEOUT_HINT = "/*+ MAX_EXECUTION_TIME(300000) */";

/** Codici con cui MySQL e TiDB interrompono una query oltre il tempo massimo. */
const TIMEOUT_CODES = new Set(["ER_QUERY_TIMEOUT", "ER_QUERY_INTERRUPTED"]);

export const isQueryTimeout = (error: unknown): boolean =>
  TIMEOUT_CODES.has((error as { code?: string } | null | undefined)?.code ?? "");
