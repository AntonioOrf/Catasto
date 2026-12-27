/**
 * Dove vive lo stato che le istanze del backend devono condividere quando ne
 * girano più d'una (Kubernetes/OpenShift con più repliche, più VM dietro un
 * bilanciatore, Vercel): contatori dei rate limit e "generazione" delle cache.
 *
 * - vuota o `memory` (default): tutto in memoria, come con un solo container;
 * - `cache`: solo la generazione delle cache sta nel database. Per un sito con
 *   una sola istanza che divide il database con un altro (server Docker e
 *   Vercel): i contatori in memoria bastano e risparmiano fino a quattro query
 *   per richiesta, che verso un database remoto si sentono;
 * - `mysql`: anche i contatori nel database dell'applicazione, senza servizi
 *   aggiuntivi (niente Redis). Costa qualche scrittura in più sul DB per ogni
 *   richiesta /api.
 *
 * Un valore sconosciuto blocca l'avvio invece di ricadere in silenzio sulla
 * memoria: con più repliche i limiti diventerebbero N volte più larghi.
 */
export type SharedState = "memory" | "cache" | "mysql";

export function parseSharedState(value: string | undefined): SharedState {
  const v = value?.trim().toLowerCase();
  if (!v || v === "memory") return "memory";
  if (v === "cache" || v === "mysql") return v;
  throw new Error(`SHARED_STATE non valida: "${value}" (valori ammessi: memory, cache, mysql)`);
}

/** I contatori dei rate limit valgono per tutte le istanze. */
export const isRateLimitShared = (): boolean => parseSharedState(process.env.SHARED_STATE) === "mysql";

/** L'invalidazione delle cache arriva alle altre istanze. */
export const isCacheShared = (): boolean => parseSharedState(process.env.SHARED_STATE) !== "memory";
