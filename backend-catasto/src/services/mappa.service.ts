import type { FiltroLuogo, LuogoMappa, MappaLuoghi, QueryGroup } from "@catasto/shared";
import { MappaModel, type AggregatoLuogo, type GeoLuogo } from "../models/mappa.model.js";
import type { StatsFilters } from "../models/stats.model.js";
import { buildQuery } from "../utils/query-builder.js";
import { buildQueryFromAst } from "../utils/query-ast-builder.js";

/** Coordinate e nomi cambiano solo con un import: cache lunga. */
const GEO_TTL_MS = 10 * 60_000;
/** Aggregati per ricerca: cache breve, come le statistiche. */
const AGGREGATI_TTL_MS = 60_000;
const AGGREGATI_MAX = 200;

interface Geo {
  luoghi: GeoLuogo[];
  disponibile: boolean;
  filtri: Map<number, FiltroLuogo>;
}

let geoCache: { promise: Promise<Geo>; expiresAt: number } | null = null;
const cache = new Map<string, { promise: Promise<MappaLuoghi>; expiresAt: number }>();

/** Errore di tabella mancante (migrazioni 006–007 non applicate): la mappa resta vuota, non va in 500. */
const tabellaMancante = (error: unknown) =>
  typeof error === "object" && error !== null && (error as { code?: string }).code === "ER_NO_SUCH_TABLE";

function geo(): Promise<Geo> {
  if (geoCache && geoCache.expiresAt > Date.now()) return geoCache.promise;
  const promise = MappaModel.luoghi()
    .then((luoghi) => ({ luoghi, disponibile: true, filtri: filtriDeiLuoghi(luoghi) }))
    .catch((error) => {
      if (tabellaMancante(error)) return { luoghi: [], disponibile: false, filtri: new Map<number, FiltroLuogo>() };
      throw error;
    });
  promise.catch(() => {
    if (geoCache?.promise === promise) geoCache = null;
  });
  geoCache = { promise, expiresAt: Date.now() + GEO_TTL_MS };
  return promise;
}

/** Nome del luogo nel catasto: il popolo, altrimenti il piviere (gonfalone, podesteria), il quartiere o la serie. */
export function nomeLuogo(g: Pick<GeoLuogo, "popolo" | "piviere" | "quartiere" | "serie">): string {
  return (g.popolo || g.piviere || g.quartiere || g.serie || "").trim();
}

const LIVELLI = ["serie", "quartiere", "piviere", "popolo"] as const;

/**
 * Luoghi che i filtri geografici della ricerca isolano davvero. Un livello
 * vuoto non si può chiedere: il luogo «Città di Pisa», senza popolo,
 * prenderebbe anche i fuochi di tutte le cappelle della città.
 */
export function filtriDeiLuoghi(luoghi: Pick<GeoLuogo, "id" | "livelli">[]): Map<number, FiltroLuogo> {
  const chiave = (l: FiltroLuogo, livelli: readonly (typeof LIVELLI)[number][]) => livelli.map((k) => l[k] ?? "").join("|");
  // Un conteggio per ogni combinazione di livelli presenti (al più 15).
  const conteggi = new Map<string, Map<string, number>>();
  const filtri = new Map<number, FiltroLuogo>();
  for (const { id, livelli } of luoghi) {
    const presenti = LIVELLI.filter((k) => livelli[k] !== undefined);
    if (presenti.length === 0) continue;
    const forma = presenti.join();
    let conta = conteggi.get(forma);
    if (!conta) {
      conta = new Map();
      for (const l of luoghi) {
        const c = chiave(l.livelli, presenti);
        conta.set(c, (conta.get(c) ?? 0) + 1);
      }
      conteggi.set(forma, conta);
    }
    if (conta.get(chiave(livelli, presenti)) === 1) filtri.set(id, livelli);
  }
  return filtri;
}

/** Unisce aggregati e coordinate: i luoghi senza coordinate finiscono nel conteggio dei non localizzati. */
export function componiMappa(aggregati: AggregatoLuogo[], luoghi: GeoLuogo[], disponibile: boolean, filtri = filtriDeiLuoghi(luoghi)): MappaLuoghi {
  const perId = new Map(luoghi.map((l) => [l.id, l]));
  const risultato: LuogoMappa[] = [];
  let fuochi = 0;
  const nonLocalizzati = { fuochi: 0, luoghi: 0 };
  for (const a of aggregati) {
    fuochi += a.fuochi;
    const g = perId.get(a.id);
    if (!g || g.lat === null || g.lng === null || g.certezza === "non_trovata") {
      nonLocalizzati.fuochi += a.fuochi;
      nonLocalizzati.luoghi += 1;
      continue;
    }
    risultato.push({
      id: a.id,
      lat: g.lat,
      lng: g.lng,
      certezza: g.certezza as LuogoMappa["certezza"],
      nome: nomeLuogo(g),
      piviere: g.piviere,
      serie: g.serie,
      nome_moderno: g.nome_moderno,
      fuochi: a.fuochi,
      imponibile_medio: a.imponibile_medio,
      quota_mestiere: a.fuochi > 0 ? a.con_mestiere / a.fuochi : 0,
      quota_migrazione: a.fuochi > 0 ? a.con_migrazione / a.fuochi : 0,
      ampiezza_media: a.ampiezza_media,
      filtro: filtri.get(a.id),
    });
  }
  risultato.sort((x, y) => y.fuochi - x.fuochi || x.id - y.id);
  return { luoghi: risultato, fuochi, non_localizzati: nonLocalizzati, disponibile };
}

export class MappaService {
  private static run(filters: StatsFilters): Promise<MappaLuoghi> {
    const key = JSON.stringify([filters.conditions, filters.params, [...filters.usedTables].sort()]);
    const cached = cache.get(key);
    if (cached && cached.expiresAt > Date.now()) return cached.promise;

    const promise = Promise.all([MappaModel.aggregati(filters), geo()]).then(([aggregati, g]) =>
      componiMappa(aggregati, g.luoghi, g.disponibile, g.filtri),
    );
    promise.catch(() => {
      if (cache.get(key)?.promise === promise) cache.delete(key);
    });
    cache.delete(key);
    if (cache.size >= AGGREGATI_MAX) {
      const oldest = cache.keys().next().value;
      if (oldest !== undefined) cache.delete(oldest);
    }
    cache.set(key, { promise, expiresAt: Date.now() + AGGREGATI_TTL_MS });
    return promise;
  }

  static searchLuoghi(filters: Record<string, unknown>) {
    return this.run(buildQuery(filters));
  }

  static queryLuoghi(ast: QueryGroup) {
    return this.run(buildQueryFromAst(ast));
  }

  /** Usata da cache-sync.service.ts (invalidazione) e dai test. */
  static clearCache(): void {
    cache.clear();
    geoCache = null;
  }
}
