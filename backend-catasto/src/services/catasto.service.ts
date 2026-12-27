import { FuocoModel, type FuocoQuery } from "../models/fuoco.model.js";
import { CommonModel } from "../models/common.model.js";
import { buildQuery, buildOrderBy } from "../utils/query-builder.js";
import { buildQueryFromAst } from "../utils/query-ast-builder.js";
import { buildSuggestFilters, parseSuggestQuery } from "../utils/suggest-query.js";
import { HttpError, type Pagination } from "../utils/validation.js";
import { TraduzioniModel, type Lingua, type TabellaLookup } from "../models/traduzioni.model.js";
import { SUGGEST_LIMIT } from "@catasto/shared";
import { ArchivioModel, PORTALE_HOME } from "../models/archivio.model.js";
import type {
  Fuoco,
  ApiResponse,
  IiifPage,
  SidebarItem,
  Parenti,
  QueryGroup,
  SuggestResponse,
} from "@catasto/shared";

/** "banco": la vista tabella con bocche ed età media (Banco di lavoro). */
export type FuochiView = "table" | "sidebar" | "banco";

/** Campi di lookup della vista tabella e tabella del dump da cui vengono. */
const FUOCO_LOOKUP_FIELDS: Partial<Record<keyof Fuoco, TabellaLookup>> = {
  mestiere: "mestieri",
  bestiame: "bestiame",
  immigrazione: "immigrazione",
  rapporto_mestiere: "rapporto_mestiere",
  casa: "casa",
  particolarita_fuoco: "particolarita_fuoco",
};

const PARENTI_LOOKUP_FIELDS: Partial<Record<keyof Parenti, TabellaLookup>> = {
  parentela_desc: "rapporti_parentela",
  sesso: "sesso_parenti",
  stato_civile: "statocivile_parenti",
  particolarita: "particolarita_parenti",
};

interface CompiledFilters {
  conditions: string;
  params: unknown[];
  usedTables: Set<string>;
}

// Manifests describe already-digitized historical volumes and never change,
// so caching them avoids re-hitting the upstream government service on
// every page load of the viewer.
const MANIFEST_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
// L'id arriva dal client: senza un tetto la cache crescerebbe con ogni id
// richiesto. La Map conserva l'ordine di inserimento, quindi la prima chiave
// e' la meno recente.
const MANIFEST_CACHE_MAX_ENTRIES = 500;
const MANIFEST_TIMEOUT_MS = 20_000;
/** Un manifest reale pesa qualche centinaio di KB: oltre questa soglia non lo leggiamo. */
const MANIFEST_MAX_BYTES = 10 * 1024 * 1024;
const manifestCache = new Map<string, { data: IiifPage[]; expiresAt: number }>();
// Richieste in volo per id: dieci utenti che aprono lo stesso volume nello
// stesso momento producono una sola chiamata all'Archivio.
const manifestInFlight = new Map<string, Promise<IiifPage[]>>();

const isHttpsUrl = (value: unknown): value is string => {
  if (typeof value !== "string") return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
};

/** Testo di una label IIIF 3 ({ "it": ["..."] }) o di una label IIIF 2 (stringa). */
function labelText(label: unknown): string {
  if (typeof label === "string") return label;
  if (label && typeof label === "object") {
    for (const values of Object.values(label)) {
      if (Array.isArray(values) && typeof values[0] === "string") return values[0];
    }
  }
  return "";
}

/**
 * Del manifest IIIF il visore usa solo etichetta e immagine di ogni carta.
 * Proiettarlo qui riduce di un ordine di grandezza la risposta e la memoria
 * della cache, e scarta URL non https che il browser non dovrebbe caricare.
 * Il Portale Archivi Nazionali pubblica manifest Presentation 3 (`items`);
 * resta letto anche il formato 2 (`sequences`) del vecchio Archivio ICAR.
 */
export function toPages(manifest: any): IiifPage[] {
  const canvases = Array.isArray(manifest?.items) ? manifest.items : manifest?.sequences?.[0]?.canvases;
  if (!Array.isArray(canvases)) return [];
  return canvases.flatMap((canvas: any) => {
    const image = canvas?.items?.[0]?.items?.[0]?.body?.id ?? canvas?.images?.[0]?.resource?.["@id"];
    if (!isHttpsUrl(image)) return [];
    const label = labelText(canvas?.label).slice(0, 200);
    return [{ label, image }];
  });
}

/** JSON di una risposta, interrotto oltre `maxBytes`: content-length può mancare o mentire. */
export async function readJsonLimited(response: Response, maxBytes: number): Promise<unknown> {
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  for await (const chunk of response.body ?? []) {
    bytes += chunk.byteLength;
    if (bytes > maxBytes) throw new HttpError(502, "Manifest dell'Archivio troppo grande");
    text += decoder.decode(chunk, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}

/**
 * Rete, DNS, certificato, timeout o corpo non JSON: il guasto è dell'Archivio,
 * non nostro. 502 o 504 invece di un 500, con la causa nei log.
 */
function erroreArchivio(error: unknown): HttpError {
  if (error instanceof HttpError) return error;
  const { name, message, cause } = error as Error & { cause?: { code?: string } };
  console.warn("⚠️  Manifest dell'Archivio non scaricabile:", cause?.code ?? message);
  return name === "TimeoutError"
    ? new HttpError(504, "L'Archivio digitale non ha risposto in tempo")
    : new HttpError(502, "Archivio digitale non raggiungibile");
}

async function fetchManifestPages(id: string): Promise<IiifPage[]> {
  // Il DB conserva l'id ICAR: il manifest sul Portale Archivi Nazionali ha
  // un indirizzo diverso, risolto da archivio_nazionale_volumi (migrazione 009).
  const volume = await ArchivioModel.findVolume(id);
  if (!volume) {
    throw new HttpError(404, "Volume non trovato nell'Archivio digitale");
  }

  return scaricaPagine(volume.manifestUrl).catch((error) => {
    throw erroreArchivio(error);
  });
}

async function scaricaPagine(manifestUrl: string): Promise<IiifPage[]> {
  const response = await fetch(manifestUrl, {
    headers: {
      Accept: "application/json",
      // Il servizio dell'Archivio risponde in modo affidabile solo a user agent da browser.
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
    },
    signal: AbortSignal.timeout(MANIFEST_TIMEOUT_MS),
  });

  if (response.status === 404) {
    throw new HttpError(404, "Volume non trovato nell'Archivio digitale");
  }
  if (!response.ok) {
    throw new HttpError(502, `Archivio digitale non disponibile (errore ${response.status})`);
  }

  return toPages(await readJsonLimited(response, MANIFEST_MAX_BYTES));
}

export class CatastoService {
  /**
   * Pipeline comune a ricerca semplice e avanzata: cambia solo il compilatore
   * delle condizioni. `view` evita di duplicare l'endpoint per la sidebar, che
   * filtra sugli stessi criteri ma proietta meno colonne e non conta i totali.
   */
  private static async runQuery(
    filters: CompiledFilters,
    { page, limit, sort_by, order }: Pagination,
    view: FuochiView,
    lang: Lingua,
  ): Promise<ApiResponse<Fuoco[]> | SidebarItem[]> {
    const { clause, usedTables: orderTables } = buildOrderBy(sort_by, order);
    const query: FuocoQuery = {
      conditions: filters.conditions,
      params: filters.params,
      usedTables: new Set([...filters.usedTables, ...orderTables]),
      orderByClause: clause,
      limit,
      offset: (page - 1) * limit,
    };

    // Le traduzioni si caricano in parallelo alla query (e di norma sono in cache).
    if (view === "sidebar") {
      const [items, traduttore] = await Promise.all([FuocoModel.getSidebar(query), TraduzioniModel.forLang(lang)]);
      return traduttore.translateRows(items, { mestiere: "mestieri" });
    }

    const [total, rows, traduttore] = await Promise.all([
      FuocoModel.count(filters.conditions, filters.params, filters.usedTables),
      FuocoModel.findAll(query).then((r) => (view === "banco" ? FuocoModel.attachComposizione(r) : r)),
      TraduzioniModel.forLang(lang),
    ]);
    const data = traduttore.translateRows(rows, FUOCO_LOOKUP_FIELDS);

    return {
      data,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  static searchFuochi(
    filters: Record<string, unknown>,
    pagination: Pagination,
    view: FuochiView,
    lang: Lingua = "it",
  ) {
    return this.runQuery(buildQuery(filters), pagination, view, lang);
  }

  static queryFuochi(ast: QueryGroup, pagination: Pagination, view: FuochiView, lang: Lingua = "it") {
    return this.runQuery(buildQueryFromAst(ast), pagination, view, lang);
  }

  /**
   * Fuochi per id, nell'ordine richiesto (confronto). Gli id inesistenti
   * mancano dalla risposta: il client li riconosce confrontando gli id.
   */
  static async getFuochiByIds(ids: number[], lang: Lingua = "it"): Promise<Fuoco[]> {
    const query: FuocoQuery = {
      conditions: `WHERE f.ID_Fuochi IN (${ids.map(() => "?").join(",")})`,
      params: ids,
      usedTables: new Set(["f"]),
      orderByClause: "ORDER BY f.ID_Fuochi",
      limit: ids.length,
      offset: 0,
    };
    const [rows, traduttore] = await Promise.all([FuocoModel.findAll(query), TraduzioniModel.forLang(lang)]);
    const byId = new Map(traduttore.translateRows(rows, FUOCO_LOOKUP_FIELDS).map((f) => [Number(f.id), f]));
    return ids.flatMap((id) => byId.get(id) ?? []);
  }

  /**
   * «Trova e aggiungi» del Banco: numero del fuoco, carta del campione o
   * parole cercate in nome, mestiere, popolo, quartiere e piviere. Le parole
   * si cercano nei testi del dump, in italiano; il mestiere torna tradotto.
   */
  static async suggestFuochi(raw: unknown, lang: Lingua = "it"): Promise<SuggestResponse> {
    const parsed = parseSuggestQuery(raw);
    if (!parsed) return { data: [], total: 0, mode: "testo" };
    const { mode, ...filters } = buildSuggestFilters(parsed);
    const [{ rows, total }, traduttore] = await Promise.all([
      FuocoModel.suggest(filters, SUGGEST_LIMIT),
      TraduzioniModel.forLang(lang),
    ]);
    return { data: traduttore.translateRows(rows, { mestiere: "mestieri" }), total, mode };
  }

  static async getParenti(fuocoId: number, lang: Lingua = "it"): Promise<Parenti[]> {
    const [rows, traduttore] = await Promise.all([CommonModel.getParenti(fuocoId), TraduzioniModel.forLang(lang)]);
    return traduttore.translateRows(rows, PARENTI_LOOKUP_FIELDS);
  }

  /** Righe grezze di `mestieri`: con la traduzione cambia `Mestiere` e l'ordine. */
  static async getMestieri(lang: Lingua = "it"): Promise<Record<string, unknown>[]> {
    const [rows, traduttore] = await Promise.all([CommonModel.getMestieriList(), TraduzioniModel.forLang(lang)]);
    if (traduttore.vuoto) return rows;
    const collator = new Intl.Collator(lang, { sensitivity: "base" });
    return traduttore
      .translateRows(rows, { Mestiere: "mestieri" })
      .sort((a, b) => collator.compare(String(a.Mestiere ?? ""), String(b.Mestiere ?? "")));
  }

  /** Scheda del volume sul Portale Archivi Nazionali; la home del portale se il volume non è mappato. */
  static async getSchedaUrl(id: number): Promise<string> {
    return (await ArchivioModel.findVolume(id))?.schedaUrl ?? PORTALE_HOME;
  }

  /** Svuota la cache dei manifest: dopo un aggiornamento di archivio_nazionale_volumi. */
  static clearManifestCache(): void {
    manifestCache.clear();
  }

  static async getManifest(id: number): Promise<IiifPage[]> {
    const key = String(id);
    const cached = manifestCache.get(key);
    if (cached && cached.expiresAt > Date.now()) return cached.data;

    const pending = manifestInFlight.get(key);
    if (pending) return pending;

    const request = fetchManifestPages(key)
      .then((data) => {
        manifestCache.delete(key);
        if (manifestCache.size >= MANIFEST_CACHE_MAX_ENTRIES) {
          const oldest = manifestCache.keys().next().value;
          if (oldest !== undefined) manifestCache.delete(oldest);
        }
        manifestCache.set(key, { data, expiresAt: Date.now() + MANIFEST_CACHE_TTL_MS });
        return data;
      })
      .finally(() => manifestInFlight.delete(key));

    manifestInFlight.set(key, request);
    return request;
  }
}
