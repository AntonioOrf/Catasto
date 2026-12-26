import {
  CAPPELLE_FUORI_MURA_PISA,
  type CittaPerQuartiereMappa,
  type FirenzeMappa,
  type FiltroLuogo,
  type LuogoMappa,
  type MappaLuoghi,
  type QueryGroup,
  type ZonaMappa,
} from "@catasto/shared";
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

/** Le tre serie della città di Firenze: 1427, 1428-29, 1429-30. */
const SERIE_FIRENZE = [1, 2, 7];
/** Luogo del gonfalone Scala nel 1427: lo crea la migrazione 012, che rimette al loro posto i fuochi di Santo Spirito. */
const SCALA_1427 = { id: 1754, serie: 1, piviere: 16 };

const serieFirenze = (g: GeoLuogo | undefined) => SERIE_FIRENZE.indexOf(g?.livelli.serie ?? -1);

/** Senza la correzione della 012 i numeri dei gonfaloni e delle cappelle di Pisa sono sbagliati: meglio non darli. */
const luoghiCorretti = (perId: Map<number, GeoLuogo>) => {
  const { serie, piviere } = perId.get(SCALA_1427.id)?.livelli ?? {};
  return serie === SCALA_1427.serie && piviere === SCALA_1427.piviere;
};

/** Totali e medie pesate sui fuochi: i luoghi di una zona hanno numeri di fuochi molto diversi. */
function sommaZona(id: number, righe: AggregatoLuogo[]): ZonaMappa {
  const somma = (valore: (a: AggregatoLuogo) => number) => righe.reduce((s, a) => s + valore(a), 0);
  const fuochi = somma((a) => a.fuochi);
  const bocche = somma((a) => a.bocche);
  const conImponibile = somma((a) => a.con_imponibile);
  return {
    id,
    fuochi,
    bocche,
    imponibile_medio: conImponibile > 0 ? somma((a) => (a.imponibile_medio ?? 0) * a.con_imponibile) / conImponibile : null,
    quota_mestiere: somma((a) => a.con_mestiere) / fuochi,
    quota_migrazione: somma((a) => a.con_migrazione) / fuochi,
    ampiezza_media: bocche / fuochi,
  };
}

const perFuochi = (x: ZonaMappa, y: ZonaMappa) => y.fuochi - x.fuochi || x.id - y.id;

/** Fuochi della città sommati per gonfalone (`id_piviere`, uguale nelle tre serie). */
export function componiFirenze(aggregati: AggregatoLuogo[], perId: Map<number, GeoLuogo>): FirenzeMappa {
  const gruppi = new Map<number, { righe: AggregatoLuogo[]; perSerie: [number, number, number]; bocchePerSerie: [number, number, number] }>();
  const totale = { fuochi: 0, bocche: 0, senza_gonfalone: 0, luoghi: 0 };
  for (const a of aggregati) {
    const g = perId.get(a.id);
    const serie = serieFirenze(g);
    if (serie < 0) continue;
    totale.fuochi += a.fuochi;
    totale.bocche += a.bocche;
    totale.luoghi += 1;
    const gonfalone = g?.livelli.piviere;
    if (gonfalone === undefined) {
      totale.senza_gonfalone += a.fuochi;
      continue;
    }
    const gruppo = gruppi.get(gonfalone) ?? { righe: [], perSerie: [0, 0, 0], bocchePerSerie: [0, 0, 0] };
    gruppo.righe.push(a);
    gruppo.perSerie[serie] += a.fuochi;
    gruppo.bocchePerSerie[serie] += a.bocche;
    gruppi.set(gonfalone, gruppo);
  }
  const gonfaloni = [...gruppi].map(([id, { righe, perSerie, bocchePerSerie }]) => ({
    ...sommaZona(id, righe),
    per_serie: perSerie,
    bocche_per_serie: bocchePerSerie,
  }));
  return { ...totale, gonfaloni: gonfaloni.sort(perFuochi) };
}

interface CittaPerQuartiere {
  serie: number;
  /** `id_quartiere` dei quartieri che stanno in un posto della città. */
  quartieri: readonly number[];
  /** Cappelle (`id_registrazione`) fuori dalle mura. */
  fuoriMura: readonly number[];
}

/** Kinzica, Ponte, Mezzo, Fuori Porta. */
const PISA: CittaPerQuartiere = { serie: 18, quartieri: [20, 21, 22, 23], fuoriMura: CAPPELLE_FUORI_MURA_PISA };
/** Porta Caldatica, Porta Sant'Andrea, Porta Guidi, Porta Lucchese. */
const PISTOIA: CittaPerQuartiere = { serie: 20, quartieri: [27, 28, 29, 30], fuoriMura: [] };

/** Fuochi della città sommati per quartiere; le cappelle fuori dalle mura restano a parte. */
function componiPerQuartiere(citta: CittaPerQuartiere, aggregati: AggregatoLuogo[], perId: Map<number, GeoLuogo>): CittaPerQuartiereMappa {
  const gruppi = new Map<number, AggregatoLuogo[]>();
  const totale = { fuochi: 0, bocche: 0, fuori_mura: 0, bocche_fuori_mura: 0, senza_quartiere: 0, bocche_senza_quartiere: 0 };
  for (const a of aggregati) {
    const livelli = perId.get(a.id)?.livelli;
    if (livelli?.serie !== citta.serie) continue;
    totale.fuochi += a.fuochi;
    totale.bocche += a.bocche;
    const { quartiere } = livelli;
    if (citta.fuoriMura.includes(a.id)) {
      totale.fuori_mura += a.fuochi;
      totale.bocche_fuori_mura += a.bocche;
    }
    // A Pisa «Cittadini salvatici» nel database è un quartiere, ma non sta in nessun posto della città.
    else if (quartiere === undefined || !citta.quartieri.includes(quartiere)) {
      totale.senza_quartiere += a.fuochi;
      totale.bocche_senza_quartiere += a.bocche;
    } else gruppi.set(quartiere, [...(gruppi.get(quartiere) ?? []), a]);
  }
  return { ...totale, quartieri: [...gruppi].map(([id, righe]) => sommaZona(id, righe)).sort(perFuochi) };
}

/** Unisce aggregati e coordinate: i luoghi senza coordinate finiscono nel conteggio dei non localizzati. */
export function componiMappa(aggregati: AggregatoLuogo[], luoghi: GeoLuogo[], disponibile: boolean, filtri = filtriDeiLuoghi(luoghi)): MappaLuoghi {
  const perId = new Map(luoghi.map((l) => [l.id, l]));
  const conCitta = luoghiCorretti(perId);
  const risultato: LuogoMappa[] = [];
  let fuochi = 0;
  let bocche = 0;
  const nonLocalizzati = { fuochi: 0, bocche: 0, luoghi: 0 };
  for (const a of aggregati) {
    fuochi += a.fuochi;
    bocche += a.bocche;
    const g = perId.get(a.id);
    // La città sta tutta in `firenze`: un suo luogo con coordinate sarebbe contato due volte.
    const inFirenze = conCitta && serieFirenze(g) >= 0;
    if (!g || inFirenze || g.lat === null || g.lng === null || g.certezza === "non_trovata") {
      nonLocalizzati.fuochi += a.fuochi;
      nonLocalizzati.bocche += a.bocche;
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
      bocche: a.bocche,
      imponibile_medio: a.imponibile_medio,
      quota_mestiere: a.fuochi > 0 ? a.con_mestiere / a.fuochi : 0,
      quota_migrazione: a.fuochi > 0 ? a.con_migrazione / a.fuochi : 0,
      ampiezza_media: a.fuochi > 0 ? a.bocche / a.fuochi : 0,
      filtro: filtri.get(a.id),
    });
  }
  risultato.sort((x, y) => y.fuochi - x.fuochi || x.id - y.id);
  return {
    luoghi: risultato,
    fuochi,
    bocche,
    non_localizzati: nonLocalizzati,
    firenze: conCitta ? componiFirenze(aggregati, perId) : undefined,
    pisa: conCitta ? componiPerQuartiere(PISA, aggregati, perId) : undefined,
    // La 012 non tocca Pistoia: i suoi numeri sono giusti anche senza.
    pistoia: componiPerQuartiere(PISTOIA, aggregati, perId),
    disponibile,
  };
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
