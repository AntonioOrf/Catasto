# Backend and API

🇮🇹 [Italiano](../backend.md) · 🇬🇧 **English**

| Field | Value |
|---|---|
| Identifier | `CAT-DOC-03` |
| Version | 2.31 |
| Date | 2026-12-27 |
| Status | Approved |
| Classification | Public |
| Owners | Antonio Orfitelli, Pasquale Ruotolo |
| Language | English (translation; the Italian text prevails) |
| Reference text | [Backend e API](../backend.md) |
| Related documents | [CAT-DOC-00 Documentation standard](../standard-documentale.md) · [CAT-DOC-01 Installation and deployment](installation.md) · [CAT-DOC-02 Architecture and data model](architecture.md) · [CAT-DOC-04 Frontend](frontend.md) · [CAT-DOC-05 Use cases](use-cases.md) · [CAT-DOC-06 Code review](code-review.md) · [Repository readme](../../README.en.md) |

---

## 1. Purpose and audience

This document is for developers, for anyone integrating the portal's API and for the administrators who handle moderation. It describes the backend of the Florentine Catasto of 1427/30 portal: a REST API written in **TypeScript** on **Node.js 20 + Express 4**, with **MySQL 8** through `mysql2/promise` and validation with **zod**. The backend exposes the *catasto* data (*fuochi* (households), family members, places, occupations), advanced search with composite queries, a proxy for the IIIF manifests of the Archivio di Stato di Firenze, and the user report system with moderation by the editorial team. The data model is described in [Architecture and data model](architecture.md), installation in [Installation and deployment](installation.md), usage scenarios in [Use cases](use-cases.md).

Contents:

2. [Code structure](#2-code-structure)
3. [Request pipeline](#3-request-pipeline)
4. [API reference](#4-api-reference)
5. [Advanced search: AST format](#5-advanced-search-ast-format)
6. [User reports and moderation](#6-user-reports-and-moderation)
7. [Translations (`lang=en`)](#7-translations-langen)
8. [Migrations](#8-migrations)
9. [Environment variables](#9-environment-variables)
10. [Scripts and tests](#10-scripts-and-tests)
11. [Known limitations](#11-known-limitations)

---

## 2. Code structure

### 2.1 Backend

**route → controller → service → model** pattern, with the domain rules shared through the `@catasto/shared` package.

```
backend-catasto/
├── migrations/
│   ├── 001_segnalazioni.sql      # application tables (segnalazioni, fuoco_segnature)
│   ├── 002_traduzioni_lookup.sql # translations of lookup labels
│   ├── 003_traduzioni_lookup_seed.sql # initial English translations
│   ├── 004_traduzioni_lookup_dump.sql # translations of the dump's actual labels (from db:export-traduzioni)
│   ├── 005_stato_condiviso.sql   # rate limiting and cache generation with several instances (SHARED_STATE=mysql)
│   ├── 006_luoghi_geo.sql        # place coordinates for the map
│   ├── 007_luoghi_geo_automatici.sql # automatic matches with Repetti (from db:import-luoghi --sql)
│   ├── 008_segnalazioni_luoghi.sql # reports on places: `localizzazione` type, `id_registrazione` column
│   ├── 009_archivio_nazionale.sql # volumes on the Portale Archivi Nazionali: ICAR id → volume page and IIIF manifest
│   ├── 010_luoghi_geo_localita.sql # `localita` certainty
│   ├── 011_luoghi_geo_popoli.sql # parishes and pivieri of the Florentine countryside with RETORE and Wikidata place names
│   ├── 012_correzione_luoghi.sql # households assigned to the wrong place: Santo Spirito, Lari, Pisa (§ 11.1)
│   ├── 013_chiavi_santo_spirito.sql # chiave_nomi of the Santo Spirito gonfaloni, after 012
│   ├── 014_eta_codici_speciali.sql # source codes that are not ages (79, 89) and typos in labels (§ 8.1)
│   ├── 015_posizione_san_miniato.sql # San Miniato and the places that take its position (§ 11.4)
│   ├── 016_posizione_luoghi_sbagliati.sql # 55 places set on the wrong point (§ 11.4)
│   ├── 017_omonimi_fuori_zona.sql # 72 places mixed up with a distant homonym (§ 11.4)
│   ├── 018_posizione_contado_pisa.sql # 92 places: Pisan countryside and last homonyms (§ 11.4)
│   ├── 019_posizione_arezzo_cortona.sql # 46 places: Arezzo, Cortona and Castiglion Fiorentino (§ 11.4)
│   ├── 020_posizione_luoghi_senza_punto.sql # 140 countryside places without a point or misplaced (§ 11.4)
│   ├── 021_posizione_porte_prato.sql # the eight gates of Prato (§ 11.4)
│   ├── 022_posizione_contado_prato.sql # 22 places in the Prato countryside (§ 11.4)
│   ├── 023_posizione_tutto_il_contado.sql # 238 places, the whole map rechecked (§ 11.4)
│   ├── 024_posizione_firenze_san_miniato.sql # 27 places, gates of Florence and San Miniato (§ 11.4)
│   ├── 025_nomi_tagliati_brunellesco.sql # Brunellesco, cut to 10 letters in three households (§ 8.2)
│   └── 026_nome_giovanni_antellini.sql # Giovanni Antellini, transcribed as Rutellini (§ 8.3)
└── src/
    ├── server.ts                  # Express bootstrap: helmet, CORS, rate limit, routes, /health
    ├── config/db.ts               # mysql2 pool (connectionLimit 50, optional TLS)
    ├── config/shared-state.ts     # SHARED_STATE: state in memory or on MySQL
    ├── config/query-timeout.ts    # time limit of queries and exports (DB_QUERY_TIMEOUT)
    ├── config/segreti.ts          # stops the startup with the example secrets
    ├── routes/
    │   ├── catasto.routes.ts      # /api/catasto (+ dedicated limiter for the manifest)
    │   ├── filter.routes.ts       # /api/filters
    │   ├── parenti.routes.ts      # /api/parenti/:id
    │   ├── mestieri.routes.ts     # /api/mestieri (public API, not used by the frontend)
    │   ├── segnalazione.routes.ts # /api/segnalazioni (public submission)
    │   ├── admin.routes.ts        # /api/admin: access, moderation, corrections, cache (§ 6.4, § 6.6)
    │   └── mappa.routes.ts        # /api/mappa
    ├── controllers/
    │   ├── catasto.controller.ts  # households, advanced search, manifest, family members, occupations
    │   ├── filter.controller.ts   # filter options
    │   ├── segnalazione.controller.ts
    │   ├── admin.controller.ts    # session, moderation, cache
    │   └── mappa.controller.ts    # map places (simple and advanced search)
    ├── services/
    │   ├── catasto.service.ts     # query orchestration + IIIF manifest proxy/caching
    │   ├── export.service.ts      # streaming CSV/XLSX export, row cap, metadata
    │   ├── stats.service.ts       # search statistics (with short-lived cache)
    │   ├── mappa.service.ts       # per-place aggregates + coordinates (cached)
    │   ├── segnalazione.service.ts# creation, anti-abuse, transactional state changes
    │   ├── correzione.service.ts  # editors' corrections on households and relatives (§ 6.6)
    │   └── cache-sync.service.ts  # cache invalidation propagated to the other instances
    ├── models/
    │   ├── fuoco.model.ts         # SELECTs on households, joins, portata shelfmark
    │   ├── common.model.ts        # lookups, filters (TTL cache), family members, occupations
    │   ├── traduzioni.model.ts    # language (`lang`), label translations (with cache)
    │   ├── stats.model.ts         # SQL aggregates: sums, quantiles with window functions, distributions
    │   ├── mappa.model.ts         # aggregates per id_registrazione, places with coordinates
    │   ├── segnalazione.model.ts
    │   ├── redattore.model.ts     # editors' access (token hashes)
    │   └── modifiche.model.ts     # only writer of the change log
    ├── middlewares/
    │   ├── redattore.middleware.ts # requireRedattore (cookie or Bearer), adminLimiter
    │   ├── async-handler.ts       # forwards async errors to the error handler
    │   └── error.middleware.ts    # 404 + error handling (masks 5xx in production)
    ├── utils/
    │   ├── validation.ts          # pagination, numeric ids, id lists, HttpError
    │   ├── rate-limit.ts          # createLimiter: shared options, shared store if SHARED_STATE=mysql
    │   ├── concorrenza.ts         # cap on concurrent work (statistics)
    │   ├── mysql-rate-limit-store.ts # express-rate-limit store on the rate_limit_hits table
    │   ├── csv.ts, traduzioni-csv.ts # CSV (results export, translations export/import)
    │   ├── luoghi-csv.ts          # query and CSV of places for the map (db:export-luoghi)
    │   ├── repetti.ts             # extraction of places from Repetti's Dictionary
    │   ├── nomi-luoghi.ts         # catasto names: comparison key, dedication and locality
    │   ├── toponimi.ts, dbf.ts    # georeferenced place names (RETORE, Wikidata)
    │   ├── pivieri.ts             # centre of a piviere derived from its parishes
    │   ├── abbina-luoghi.ts       # matching of catasto places with Repetti entries and place names
    │   ├── differenze-luoghi.ts   # places that change between two matchings
    │   ├── export-columns.ts      # columns and cells of exported files
    │   ├── export-writers.ts      # streaming writers for CSV and XLSX
    │   ├── describe-filters.ts    # human-readable description of a simple search
    │   ├── query-builder.ts       # simple search (query string) → parameterised SQL
    │   ├── query-ast-builder.ts   # advanced search (AST) → parameterised SQL
    │   └── moderazione-token.ts   # HMAC tokens for the Accept/Reject links
    ├── views/moderazione.page.ts  # HTML confirmation/outcome pages for moderation
    └── scripts/
        ├── migrate.ts             # migration runner (with a MySQL lock across instances)
        ├── export-traduzioni.ts   # CSV of lookup values without a translation
        ├── import-traduzioni.ts   # import of the CSV filled in by the editors
        ├── export-luoghi.ts       # CSV of places (id_registrazione) with the number of households
        ├── repetti-luoghi.ts      # places from Repetti's Dictionary (repetti:luoghi)
        ├── toponimi-punti.ts      # CSV of georeferenced place names (toponimi:punti)
        ├── repetti-abbina.ts      # matching of places (repetti:abbina)
        └── repetti-differenze.ts  # comparison of two matchings (repetti:differenze)
```

### 2.2 Shared package

The **`packages/shared`** package holds what frontend and backend must see in the same way:

| File | Content |
|---|---|
| `fields.ts` | `FIELD_REGISTRY`: queryable fields, type, SQL column, allowed operators, required joins |
| `query-ast.ts` | `QueryGroup` / `QueryCondition` types and limits (`AST_MAX_DEPTH`, `AST_MAX_CONDITIONS`, …) |
| `index.ts` | Response types (`Fuoco`, `FilterOptions`, `CatastoStats`, …) |
| `labels.ts` | English labels of fields and operators, `describeQuery` (human-readable description of a query, used by the preview and by exports) |
| `segnalazioni.ts` | User report types and states (`TIPI_SEGNALAZIONE`; `TIPI_SEGNALAZIONE_FUOCO` for those of the household record) |
| `redattori.ts` | Roles, list of editors and access history |
| `statistiche.ts` | Closed list of the counted events, with the check on their values; statistics, data quality and system responses |
| `segnatura.ts` | Parser for the *portata* (declaration) shelfmark (`ASFi, Catasto 81, c. 245r`) |

---

## 3. Request pipeline

```mermaid
flowchart LR
    C[Browser] -->|/api/...| H[helmet · CORS · compression<br/>express.json 64kb]
    H --> RL[apiLimiter<br/>300 req / 15 min / IP]
    RL --> R[Route]
    R --> V[Controller<br/>zod validation]
    V --> S[Service]
    S --> M[Model]
    M -->|parameterised SQL| DB[(MySQL)]
    S -->|IIIF manifest| ICAR[Portale Archivi Nazionali]
    V -->|error| E[errorHandler<br/>JSON error]
```

- **No user value ever reaches the SQL text**: columns, joins and orderings come from whitelists (`FIELD_REGISTRY`, `buildOrderBy`); every value is passed as a `?` placeholder.
- Validation errors become `400 {"error": "..."}`; in production, 5xx responses return `"Internal Server Error"` with no stack trace.

---

## 4. API reference

### 4.1 Base URL and data provenance

Base URL: same origin as the site (`/api`, served by the same process), or `http://localhost:3005` in development.

Responses mix the three provenance levels of the [documentation standard](../standard-documentale.md#56-provenienza-e-integrità-del-dato--provenance-and-data-integrity):

| Level | In the responses |
|---|---|
| **Source datum** | Households, family members and lookup labels read from the dump (Herlihy–Klapisch-Zuber research, digitised by ACRH); volume and folio of the *campione* (official register) (`volume`, `foglio`) |
| **Contributed datum** | `segnatura_portata`: proposed through a user report and published only after acceptance by the editors (table `fuoco_segnature`) |
| **Derived datum** | Statistics (`/stats`), English translations of labels (`lang=en`), orderings, human-readable query descriptions, IIIF archive codes associated with volumes |

Economic values (*fortune* (property), credit, credit in the Monte, taxable assets, deductions) are in **florins** (fl.), as in the source data, and are neither converted nor rounded. A value missing from the source stays missing (`null`, an empty cell in exports), never `0`.

> The **`serie`** parameter and field always denote the household's **territorial series** (city, *contado*, district), not an archival series.

### 4.2 Endpoint summary

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/health`, `/health/ready` | public | Service and database status (readiness) |
| GET | `/health/live` | public | The process responds, without querying the database (liveness) |
| GET | `/api/catasto` | public | Simple search, table view (paginated) |
| GET | `/api/catasto/fuochi?ids=` | public | Up to 50 households by id, for selection and comparison |
| GET | `/api/catasto/suggest?q=` | public (600/15 min) | Up to 8 households for the workbench's "Find and add" |
| GET | `/api/catasto/sidebar` | public | Simple search, lightweight index for the sidebar |
| POST | `/api/catasto/query` | public | Advanced search with AST |
| GET | `/api/catasto/stats` | public, 150 req/15 min | Statistics on the simple search |
| POST | `/api/catasto/query/stats` | public, 150 req/15 min | Statistics on the advanced search |
| GET | `/api/catasto/export` | public, 20 req/15 min | CSV/XLSX export of the simple search, all pages |
| POST | `/api/catasto/query/export` | public, 20 req/15 min | CSV/XLSX export of the advanced search |
| GET | `/api/catasto/manifest/:id` | public, 30 req/15 min | Pages of the digitised volume (IIIF) |
| GET | `/api/catasto/scheda/:id` | public, 30 req/15 min | Redirect (302) to the volume page on the Portale Archivi Nazionali |
| GET | `/api/filters` | public | Filter options |
| GET | `/api/parenti/:id` | public | Members of the household |
| GET | `/api/mestieri` | public (API) | Raw list of occupations, for API users |
| GET | `/api/mappa/luoghi` | public, 150 req/15 min | Map places with aggregates of the simple search |
| POST | `/api/mappa/query` | public, 150 req/15 min | Map places for the advanced search |
| POST | `/api/segnalazioni` | public, 5 req/hour | Submits a user report |
| — | `/api/admin/*` | editors | Sign-in, moderation, statistics; editors, system and cache for admins only (§ 6.4, § 6.7) |
| `POST` | `/api/visite` | public | Visit counters, always `204` (§ 6.7) |

Every read endpoint accepts `?lang=en` (including `POST /api/catasto/query`, in the query string): see [Translations](#7-translations-langen).

### 4.3 Rate limits

| Limiter | Scope | Threshold |
|---|---|---|
| `apiLimiter` | all of `/api` except `/api/admin`, which an open panel reads again every 10 seconds | 300 requests / 15 min / IP |
| manifest | `/api/catasto/manifest/:id` | 30 requests / 15 min / IP |
| `statsLimiter` | `GET /api/catasto/stats`, `POST /api/catasto/query/stats` | 150 requests / 15 min / IP |
| `mappaLimiter` | `GET /api/mappa/luoghi`, `POST /api/mappa/query` | 150 requests / 15 min / IP |
| `exportLimiter` | `GET /api/catasto/export`, `POST /api/catasto/query/export` | 20 requests / 15 min / IP |
| `segnalazioneLimiter` | `POST /api/segnalazioni` | 5 / hour / IP, plus 10 / hour per IP hash stored in the DB |
| `adminLimiter` | `/api/admin` | 100 **failed** requests / 15 min / IP |
| `visite` | `POST /api/visite` | 200 submissions / 15 min / IP; beyond that it responds `204` and does not count |

All limiters are created by `createLimiter` (`src/utils/rate-limit.ts`). With `SHARED_STATE` empty or `cache`, counters are kept in memory: they apply per process and reset on restart. With `SHARED_STATE=mysql` they live in the `rate_limit_hits` table (migration 005) and apply across all backend instances, with time computed by the database; if the database does not respond, the request goes through uncounted. Behind a proxy, set `TRUST_PROXY` (see [variables](#9-environment-variables)), otherwise all requests appear to come from the same IP.

### 4.4 Pagination and sorting

Applies to `/api/catasto`, `/api/catasto/sidebar` and `POST /api/catasto/query`. Invalid values do not raise an error: the default is used.

| Parameter | Values | Default |
|---|---|---|
| `page` | integer 1–100000 | `1` |
| `limit` | integer 1–2000 | `50` (`1000` on `GET /sidebar`) |
| `sort_by` | `fortune`, `credito`, `creditoM`, `imponibile`, `deduzioni`, `localita`; any other value sorts by name. Ties are broken by household id, so pages never overlap | name |
| `order` | `ASC` / `DESC` | `ASC` |

### 4.5 Simple search: `GET /api/catasto`

All filters are **scalar** query parameters (`?x[]=` → 400), at most 200 characters long. Unknown keys are ignored.

| Parameter | Semantics |
|---|---|
| `q_persona` | Words of the name, in any order; `di` is ignored. `?q_persona=nuto di nardo` → `Nome_Fuoco LIKE %nuto% AND LIKE %nardo%` |
| `q_localita` | Text searched in quarter, *popolo* (parish), *piviere* (pieve district) or territorial series |
| `volume` | Exact volume of the *campione* (`81`) |
| `mestiere`, `bestiame`, `immigrazione`, `rapporto`, `casa` | Numeric id of the lookup entry |
| `fortune_min` / `fortune_max` (and `credito_*`, `creditoM_*`, `imponibile_*`, `deduzioni_*`) | Ranges in florins (`>=` / `<=`) |
| `serie`, `quartiere`, `piviere`, `popolo` | Comma-separated list of ids (max 100): `?quartiere=3,7`. `serie` is the territorial series |
| `particolarita_parente` | The household has at least one family member with that particularity |
| `ids` | Hand-picked households: comma-separated list of ids, at most `SELECTION_MAX_FUOCHI` (500). Used by the selection export and by workbench collections |

Example (illustrative values):

```http
GET /api/catasto?q_persona=nardo&quartiere=3,7&fortune_min=500&sort_by=fortune&order=DESC&limit=20
```

```json
{
  "data": [
    {
      "id": 1234,
      "nome": "NUTO NARDO", "id_registrazione": 969,
      "imponibile": 120, "credito": 45, "credito_m": 0, "fortune": 800, "deduzioni": 200,
      "volume": "81", "foglio": "245",
      "particolarita_fuoco": null, "bestiame": "Bue", "immigrazione": null,
      "rapporto_mestiere": "Lavoratore", "mestiere": "Lanaiolo", "casa": "Propria",
      "quartiere": "San Giovanni (I)", "popolo": "San Lorenzo", "piviere": null, "serie": "Città",
      "codice_archivio": "…",
      "segnatura_portata": "ASFi, Catasto 125, c. 306",
      "codice_archivio_portata": "…"
    }
  ],
  "pagination": { "total": 37, "page": 1, "limit": 20, "totalPages": 2 }
}
```

- `id_registrazione` is the household's place, the same identifier as the map places (§ 4.18). It appears in the table view (`GET /api/catasto`, `POST /api/catasto/query`) and the frontend uses it for the "Luogo sulla mappa" link. The export columns do not change: they are an explicit list in `src/utils/export-columns.ts`.
- `volume` and `foglio` are the file (volume) and item (folio) of the **campione** in which the household is recorded (source datum).
- `codice_archivio` identifies the digitised volume of the **campione** (from `t_archivio_volumi`): when present, the folio viewer can open the folio.
- `segnatura_portata` is the shelfmark of the **portata** published by the editors (from `fuoco_segnature`, contributed datum); `codice_archivio_portata` is the matching volume, if digitised. The shelfmark is returned as recorded: the normalised citation form is `ASFi, Catasto, <volume>, c. <n><r|v>` (see the [documentation standard](../standard-documentale.md#53-segnature--shelfmarks)).

### 4.6 Sidebar index: `GET /api/catasto/sidebar`

Same filters. The response has **no wrapper** and is designed for a long, lightweight list:

```json
[{ "id": 1234, "nome": "NUTO NARDO", "mestiere": "Lanaiolo" }]
```

### 4.7 Advanced search: `POST /api/catasto/query`

```json
{
  "ast": { "kind": "group", "op": "AND", "children": [ … ] },
  "view": "table",
  "page": 1, "limit": 50, "sort_by": "fortune", "order": "DESC"
}
```

`view` is `"table"` (response as for `GET /api/catasto`), `"banco"` (as `"table"`, plus `bocche` and `eta_media` for each household) or `"sidebar"` (response as for `GET /sidebar`). `GET /api/catasto` also accepts `view=banco`: the *bocche* (dependants; registered family members, 0 if none) and the mean age come from a single grouped query on the family members of the households on the page. An invalid AST → `400 {"error":"Query non valida: …"}`. The format is described [below](#5-advanced-search-ast-format).

### 4.8 Households by id: `GET /api/catasto/fuochi?ids=12,345,678`

Loads the selected households in a single request (selection bar, comparison view), even when they come from different pages or searches. `ids` is a comma-separated list of numeric ids, at most `FUOCHI_BY_IDS_MAX` (50, in `@catasto/shared`; the client splits a larger selection into chunks); duplicates count once. Any other form (empty, non-numeric, array, too many ids) → `400`.

Response: an array of households with the same fields as `GET /api/catasto`, **in the order of the requested ids**; non-existent ids are silently missing (the client compares them with those requested). Accepts `lang`.

### 4.9 Find and add: `GET /api/catasto/suggest?q=…`

The workbench's "Find and add" box: it answers while the user types, separately from the full search (it does not touch the workbench query). `q` is read in three ways (`utils/suggest-query.ts`):

- `#10342` or `10342`: the **household number**;
- `vol. 79 c. 12` (also `vol 79, c 12r`, `volume 79 carta 12v`, or just `vol. 79`): the **folio of the campione**; the volume is compared as a number, and a folio without `r`/`v` matches both recto and verso;
- otherwise **words**: each must appear (LIKE, escaped) in head of household, occupation, *popolo*, quarter or *piviere*; "di" is dropped as in the person search, isolated initials ("s.") count only if there is nothing else, at most 6 words. The search runs on the dump's text, in Italian.

Response: `{ "data": [{ "id", "nome", "mestiere", "quartiere", "popolo", "imponibile", "volume", "foglio" }], "total": 23, "mode": "testo" }`, at most `SUGGEST_LIMIT` (8) households sorted by name; `total` counts all matches, `mode` is `id`, `carta` or `testo`. The occupation is translated with `lang`. Empty `q` → no results; too long (over 200) or non-textual → `400`. It has its own limit (600 requests every 15 minutes) so as not to consume the table's.

### 4.10 Search statistics: `GET /api/catasto/stats`

Aggregates (derived data) over the **same households as the table**: accepts the same filters as `GET /api/catasto` (pagination and sorting are ignored) and `lang`. `POST /api/catasto/query/stats` does the same with `{ "ast": … }` in the body. The condition compiler is the same as the search's, so `fuochi` always equals the table's `pagination.total`.

```json
{
  "fuochi": 10,
  "parenti": 20,
  "economia": {
    "fortune": { "presenti": 9, "assenti": 1, "somma": 16630, "media": 1847.78, "mediana": 450,
                 "q1": 120, "q3": 1000, "min": 0, "max": 9000 },
    "credito": { … }, "credito_m": { … }, "imponibile": { … }, "deduzioni": { … }
  },
  "mestieri":  { "voci": [{ "label": "Lanaiolo", "n": 3 }], "altro": 0, "assenti": 3 },
  "quartieri": { "voci": [{ "label": "San Giovanni", "n": 5 }], "altro": 0, "assenti": 3 },
  "serie":     { "voci": [ … ], "altro": 0, "assenti": 1 },
  "membri": [{ "membri": 0, "fuochi": 1 }, { "membri": 1, "fuochi": 4 }],
  "eta": { "fasce": [{ "da": 0, "sesso": "Femmina", "n": 2 }], "assenti": 1 },
  "statoCivile": { "voci": [ … ], "altro": 0, "assenti": 3 },
  "fasceImponibile": { "fasce": [{ "da": 0, "n": 1 }, { "da": 1, "n": 2 }, …], "assenti": 0 }
}
```

- **Missing values**: for each economic measure, `assenti` counts the households with no value; sum, mean, minimum, maximum and quantiles use only the values present (consistent with R-13: missing is not 0). With no values present, the measures are `null`. All economic measures are in florins.
- **Median and quartiles**: "type 7" definition (linear interpolation, as in R, numpy and Excel `QUARTILE.INC`), computed in MySQL 8 with `ROW_NUMBER()` and `COUNT(*) OVER ()`: for each measure the DB returns at most six rows, never the whole column.
- **Distributions**: `mestieri` lists the top 10 entries, the rest summed in `altro`; `quartieri` and `serie` (territorial series) merge same-name partitions as the filters do; `assenti` = label not given.
- **Composition**: `membri` = number of households per number of registered family members (0 included); `eta` = family members per 5-year age band (`da`; 90 = 90 and over) and sex, with missing ages counted separately (0 = under one year, source codes in § 8.1); `statoCivile` = family members per marital status.
- **Taxable assets bands**: households per band (`da` = lower bound, `IMPONIBILE_BANDS` bands from `@catasto/shared`: 0, 1–50, 51–200, 201–500, 501–1,000, above, in florins), always all of them even when empty, with missing taxable assets counted separately. They feed the workbench chart.
- **Language**: with `lang=en`, the labels of occupations, sex and marital status are translated (places excluded, as in the rest of the API).
- **Cache**: 60 seconds, key = compiled SQL + parameters + language (two equivalent searches share the result), at most 200 entries; concurrent requests for the same key share the computation. On the full dataset (61,000 households, 270,000 family members, local MySQL 8) a cold request takes about one second.

### 4.11 Search export: `GET /api/catasto/export`

Returns **all** the rows of the search as a file, in the same order as the table. Accepts the same filters and sorting as `GET /api/catasto` (pagination is ignored), plus:

| Parameter | Values | Default | Effect |
|---|---|---|---|
| `format` | `csv`, `xlsx` | `csv` | File format |
| `parenti` | `true`/`false` (`1`/`0`) | `false` | CSV: returns the **family members file** instead of the households file. XLSX: adds the "Parenti" sheet |
| `sep` | `comma`, `semicolon` (or `,`/`;`) | `comma` | CSV separator. The semicolon is needed by Excel in Italian locale |
| `lang` | `it`, `en` | `it` | Language of headers, metadata and lookup labels |

`POST /api/catasto/query/export` does the same with the advanced search AST; the options go in the body alongside `ast`, `sort_by` and `order` (`lang` stays in the query string):

```json
{ "ast": { "kind": "group", "op": "AND", "children": [ … ] }, "sort_by": "fortune", "order": "DESC", "format": "xlsx", "parenti": true }
```

**Content.**

- **Households**: one row per household with id, name, occupation, employment relation, livestock, immigration, house, particularity, territorial series, quarter, *piviere*, *popolo*, *fortune*, credit, credit in the Monte, taxable assets, deductions (in florins), volume, folio, *portata* shelfmark and archive code of the volume (IIIF).
- **Family members** (long format): household id and name, kinship, sex, age, marital status, particularity; one row per family member. Ages stay numbers; a metadata line explains the codes 0, 81, 91 and 99 (§ 8.1).
- Missing values are **empty cells**, never `0`; zeros stay zeros. Numbers are numbers (in XLSX too); lookup labels are translated with `lang=en`.
- **Metadata**: source (Klapisch-Zuber / ACRH), export date, human-readable description of the query (the same as the advanced search preview), sorting, number of households. In the CSV they are leading lines starting with `#` (R: `comment.char = "#"`, pandas: `comment="#"`); in the XLSX they are in the "Info" sheet.
- **CSV**: UTF-8 **with BOM** (so Excel recognises accented characters), RFC 4180, lines terminated by CRLF.
- File name in `Content-Disposition`: `catasto1427-fuochi-AAAA-MM-GG.csv`, `catasto1427-parenti-AAAA-MM-GG.csv` or `catasto1427-AAAA-MM-GG.xlsx` (`AAAA-MM-GG` = export date, ISO 8601 `YYYY-MM-DD`). The `X-Export-Total` header reports the number of households.

**Streaming.** Rows are read from the DB and written as they arrive (mysql2 stream with backpressure, streaming `exceljs` for XLSX): the full export is never held in memory. A query stream is always read to the end, even if the client disconnects midway, because a paused connection would never return to the pool.

**Limits.** Before writing any byte the backend counts the households: above `EXPORT_MAX_ROWS` (default 100,000, more than the whole dataset) it responds `400 {"error":"La ricerca restituisce N fuochi: l'export è limitato a M. Restringi i filtri e riprova."}` ("The search returns N households: export is limited to M. Narrow the filters and try again."), never a truncated file. Invalid filters, AST or options are also `400`. A DB error after the export has started closes the connection: the client sees a failed download.

Example (fictitious domain):

```bash
curl -o fuochi.csv "https://catasto.example.org/api/catasto/export?quartiere=1,2&sort_by=fortune&order=DESC&sep=semicolon"
```

### 4.12 IIIF manifest: `GET /api/catasto/manifest/:id`

Proxy to the volume's IIIF manifest (Presentation 3) on the Portale Archivi Nazionali (Archivio di Stato di Firenze, fonds "Catasto del 1427 - Archivio Digitale"). `:id` is the ICAR id stored in `codice_archivio`; the `archivio_nazionale_volumi` table (migration 009) maps it to the manifest address on `public-api.prod.os01.ocp.cineca.it` (the old ICAR digital archive, `archiviodigitale-icar.cultura.gov.it`, is no longer online). Returns only what the folio viewer needs:

```json
[
  { "label": "Cat_68_0130_registro_c_0103", "image": "https://…/full/max/0/default.jpg" },
  { "label": "Cat_68_0131_registro_c_0104", "image": "https://…/full/max/0/default.jpg" }
]
```

- `https` images only; `label` (the folio, recto/verso, as given by the manifest) truncated to 200 characters.
- 24 h in-memory cache (max 500 volumes) and `Cache-Control: public, max-age=86400`; concurrent requests for the same volume are merged into a single call.
- Errors: `400` non-numeric id · `404` volume not found or not digitized · `502` Archive unreachable, invalid response or manifest over 10 MB · `504` Archive over the time limit. In production 502 and 504 have a generic message: the viewer recognises them from the status and says that the Archive's website is not responding.
- If the portal changes its identifiers, update the rows of `archivio_nazionale_volumi` and call `POST /api/admin/cache` (§4.15), which also clears the manifest cache.

`GET /api/catasto/scheda/:id` uses the same table and answers `302` to the volume page (`https://archivinazionali.cultura.gov.it/it/unita-archivistica/-/ua/view/{id}`), or to the portal home if the volume is not mapped: it is the viewer's "original site" link.

### 4.13 Filter options: `GET /api/filters`

Options for the filter menus. The optional parameters `serie` (territorial series), `quartiere`, `piviere` (id lists) narrow the lower geographical levels.

```json
{
  "mestieri":   [{ "id": 12, "label": "Lanaiolo" }],
  "quartieri":  [{ "id": "3,7", "label": "San Giovanni" }],
  "bestiame": [], "rapporto": [], "immigrazione": [], "serie": [],
  "pivieri": [], "popoli": [], "particolaritaParente": [], "casa": []
}
```

For geographical partitions, same-name entries differing only by Roman numeral (`San Giovanni (I)`, `San Giovanni (II)`) are **merged**: the `id` is the list `"3,7"`, to be passed as is to the simple search. Static options stay cached for the lifetime of the process.

### 4.14 Household members: `GET /api/parenti/:id`

Example (illustrative values):

```json
[
  { "n": 1, "eta": 40, "parentela_desc": "Capofamiglia", "sesso": "M", "stato_civile": "Coniugato", "particolarita": null },
  { "n": 2, "eta": 32, "parentela_desc": "Moglie",       "sesso": "F", "stato_civile": "Coniugata", "particolarita": null }
]
```

A non-existent household returns `[]`.

### 4.15 Cache invalidation: `POST /api/admin/cache`

Editors' route, with the personal token (§ 6.4). Clears the filter options, translations, IIIF manifest, statistics and map caches: the next request reloads them from the DB. Use it after re-importing the dump or importing translations, so as not to wait for expiry (`FILTERS_CACHE_TTL`, one hour by default) or restart the backend.

With `SHARED_STATE=cache` or `mysql` the request reaches a single instance, which increments the generation in `cache_generazioni`; the others re-read it at most every 30 seconds, on the first `/api` request, and clear their own caches if it has changed (`src/services/cache-sync.service.ts`). The check is driven by requests rather than a timer, so it also works on Vercel.

```bash
curl -X POST -H "Authorization: Bearer $TOKEN" https://catasto.example.org/api/admin/cache
# {"ok":true}
```

### 4.16 Occupations: `GET /api/mestieri`

Raw rows of the `mestieri` table, sorted by name (by translated label with `lang=en`). The frontend does not use it (it takes occupations from `/api/filters`): it remains as a **public API** for those extracting the data, with the same shape as the dump's columns. Consider it stable: changing it breaks external clients.

### 4.17 Service status: `GET /health`, `/health/ready`, `/health/live`

| Route | Response | Use |
|---|---|---|
| `/health`, `/health/ready` | `200 {"status":"ok","db":"up"}` or `503 {"status":"error","db":"down"}` | Readiness: the instance can serve requests. Dockerfile `HEALTHCHECK`, Kubernetes `readinessProbe`, monitoring |
| `/health/live` | always `200 {"status":"ok"}` | Liveness: the process responds. Kubernetes `livenessProbe` and `startupProbe`. It does not query the database, so an unreachable database does not make every instance restart in a loop |

None of the three is subject to rate limiting.


### 4.18 Map of places: `GET /api/mappa/luoghi`

One point per place (`id_registrazione`) with aggregates of the search's households: it accepts the same filters as the simple search (`GET /api/mappa/luoghi?mestiere=3`); `POST /api/mappa/query` with `{ "ast": … }` does the same on the advanced search AST. Pagination and sorting are ignored. Coordinates come from the `luoghi_geo` table (migrations `006`–`007`, § 11.4).

```json
{
  "luoghi": [
    { "id": 969, "lat": 43.59933, "lng": 11.572767, "certezza": "sicura",
      "nome": "Pop. S. Lorenzo a Persignano", "piviere": "Piv. di Gropina (I)",
      "serie": "Contado Fiorentino", "nome_moderno": "PERSIGNANO",
      "fuochi": 21, "bocche": 84, "imponibile_medio": 18.4286, "quota_mestiere": 0.2381,
      "quota_migrazione": 0.1429, "ampiezza_media": 4,
      "filtro": { "serie": 3, "quartiere": 7, "piviere": 60, "popolo": 512 } }
  ],
  "fuochi": 60976,
  "bocche": 268000,
  "non_localizzati": { "fuochi": 13534, "bocche": 52800, "luoghi": 208 },
  "disponibile": true
}
```

- `bocche` (mouths): members recorded in the households, head included (rows of `parenti`); a household with no members adds zero. It is a count of the source, not an estimate of the population. It goes with `fuochi` in every total (`bocche_per_serie`, `bocche_fuori_mura`, `bocche_senza_quartiere`); the values in the examples are made up.
- `quota_mestiere`: households with a trade other than "non specificato"; `quota_migrazione`: households with an immigration code other than "Non specificato" (origin or residence elsewhere); `ampiezza_media`: recorded members per household, households without members included.
- Places without coordinates (`non_trovata`, or missing from `luoghi_geo`) are not in `luoghi` but are counted in `non_localizzati`.
- Without the `luoghi_geo` table the response has `disponibile: false` and no places, instead of an error.
- Cache: coordinates 10 minutes, per-search aggregates 60 seconds. Limit: 150 requests / 15 min / IP, like the statistics.

For the city of Florence the response also has `firenze`, the households by gonfalone added up over the three series (1, 2 and 7):

```json
{
  "firenze": {
    "fuochi": 10004, "bocche": 38000, "senza_gonfalone": 1, "luoghi": 48,
    "gonfaloni": [
      { "id": 16, "fuochi": 570, "bocche": 2223, "per_serie": [549, 10, 11], "bocche_per_serie": [2141, 39, 43], "imponibile_medio": 512.4,
        "quota_mestiere": 0.41, "quota_migrazione": 0.02, "ampiezza_media": 3.9 }
    ]
  }
}
```

(the indicators in the example are made up)

- `id` is `id_piviere`: the dump stores the gonfalone there, the same in all three series. `per_serie` follows the order 1427, 1428-29, 1429-30. Only gonfaloni with at least one household in the search are listed.
- Averages are weighted by the households of the three series; `imponibile_medio` only by those with a taxable value.
- The households in `firenze` are included in `non_localizzati`: the city has no point in `luoghi`, even if one of its places has coordinates in `luoghi_geo`.
- `firenze` is missing if place 1754 (Scala in 1427) does not exist, that is, if migration `012` has not been applied: the Santo Spirito numbers would be wrong (§ 11.1).
- `filtro`, on each place, holds the search parameters (`serie`, `quartiere`, `piviere`, `popolo`) that return exactly its households (the ids in the example are made up). It is missing if no combination isolates the place: "Città di Pisa", without a parish, would also take in the city's chapels.

For the city of Pisa (series 18) there is `pisa`, the households by quarter:

```json
{
  "pisa": {
    "fuochi": 1751, "bocche": 7700, "fuori_mura": 161, "bocche_fuori_mura": 710,
    "senza_quartiere": 61, "bocche_senza_quartiere": 250,
    "quartieri": [
      { "id": 20, "fuochi": 596, "bocche": 2622, "imponibile_medio": 261.2,
        "quota_mestiere": 0.61, "quota_migrazione": 0.34, "ampiezza_media": 4.4 }
    ]
  }
}
```

- `id` is `id_quartiere`. Quarters add up only the parishes inside the walls, with weighted averages as for Florence; `fuori_mura` are the households of the six parishes in `CAPPELLE_FUORI_MURA_PISA`, `senza_quartiere` the "Cittadini salvatici" and "Città di Pisa". The three parts add up to `fuochi`.
- The single parishes stay in `luoghi`, with their `filtro`: the households in `pisa` are not in `non_localizzati`.
- `pisa` is missing when `firenze` is missing: migration `012` also corrects the Fuori Porta parishes and the Cittadini salvatici.
- `pistoia` has the same shape for the city of Pistoia (series 20): the quarters are the four gates, `fuori_mura` and `senza_quartiere` are zero. Migration `012` does not affect it, so it does not depend on `firenze`.

---

## 5. Advanced search: AST format

### 5.1 Structure and limits

```mermaid
classDiagram
    class QueryGroup {
      kind: "group"
      op: "AND" | "OR"
      not?: boolean
      children: (QueryGroup | QueryCondition)[]  // max 50
    }
    class QueryCondition {
      kind: "condition"
      field: string      // FIELD_REGISTRY key
      operator: string
      value?: string | number | (string|number)[]
    }
    QueryGroup o-- QueryGroup
    QueryGroup o-- QueryCondition
```

**Limits** (exceeded → 400, never truncation): depth 5, 50 conditions in total of which at most 10 on relatives, 100 values for `in`/`not_in`, 200 characters per text value.

### 5.2 Fields

| Key | Label | Type | Notes |
|---|---|---|---|
| `nome` | Household name | text | |
| `volume` | Volume | text | volume of the *campione* |
| `foglio` | Folio (c.) | text | folio of the *campione* |
| `fortune`, `credito`, `credito_m`, `imponibile`, `deduzioni` | Economic data | number | florins |
| `mestiere`, `bestiame`, `immigrazione`, `rapporto`, `casa` | Attributes | enum | lookup id |
| `serie`, `quartiere`, `piviere`, `popolo` | Geography | enum | join on `t_struttura_catastale`; `serie` = territorial series |
| `particolarita_parente` | Family member particularity | enum | `EXISTS` on family members |
| `eta_parente` | Family member age | number | `EXISTS`: "at least one family member with…"; 0 = under one year (§ 8.1) |
| `segnatura_portata` | *Portata* shelfmark | text | editorial datum (contributed datum) |

### 5.3 Operators

| Type | Operators |
|---|---|
| text | `contains`, `not_contains`, `starts_with`, `eq`, `neq`, `is_empty`, `is_not_empty` |
| number | `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `between` (`[min, max]`), `is_empty`, `is_not_empty` |
| enum | `eq`, `neq`, `in`, `not_in`, `is_empty`, `is_not_empty` |

Rules for translation into SQL:

- `neq`, `not_contains`, `not_in` also include `NULL` values ("different from X" includes "not given").
- On family member fields, negative forms become `NOT EXISTS`: `eta_parente neq 0` = "no family member aged 0".
- `not: true` on a group produces `( … ) IS NOT TRUE`, so it also includes households where the field is not given; an empty group evaluates to `1=1`.
- For `serie`, `quartiere`, `piviere` and `popolo` the value may be the id list returned by `/api/filters` (`"3,7"`): `eq` becomes `IN (3, 7)`, `neq` `NOT IN`, and lists inside `in` / `not_in` are expanded.
- An AST deeper than 5 levels is rejected with `400` before full validation, even when nested thousands of times.

### 5.4 Example

"Households whose name contains *Nardo*, with *fortune* between 100 and 500 florins **or** occupation 12/15, and at least one family member over 60" (illustrative values):

```json
{
  "ast": {
    "kind": "group", "op": "AND", "children": [
      { "kind": "condition", "field": "nome", "operator": "contains", "value": "nardo" },
      { "kind": "group", "op": "OR", "children": [
        { "kind": "condition", "field": "fortune",  "operator": "between", "value": [100, 500] },
        { "kind": "condition", "field": "mestiere", "operator": "in",      "value": [12, 15] }
      ]},
      { "kind": "condition", "field": "eta_parente", "operator": "gt", "value": 60 }
    ]
  },
  "view": "table", "page": 1, "limit": 50, "sort_by": "fortune", "order": "DESC"
}
```

Generated SQL (simplified):

```sql
WHERE ( f.Nome_Fuoco LIKE ? ESCAPE '!'
        AND ( f.Fortune_Fuoco BETWEEN ? AND ? OR f.Mestiere_Fuoco IN (?, ?) )
        AND EXISTS (SELECT 1 FROM parenti p_sub
                    WHERE p_sub.ID_FUOCO = f.ID_Fuochi AND p_sub.Eta > ?) )
-- parameters: ['%nardo%', 100, 500, 12, 15, 60]
```

---

## 6. User reports and moderation

User reports are the channel for **contributed data**: a user's proposal becomes visible only after the editors' decision.

### 6.1 Submission: `POST /api/segnalazioni`

| Field | Rules |
|---|---|
| `id_fuoco` | integer > 0 or `null` (required for `segnatura`, forbidden for `localizzazione`); if present it must exist |
| `id_registrazione` | integer > 0 or `null`: the map place. Required for `localizzazione`, forbidden for the other types; the place must exist (otherwise `400`) |
| `tipo` | `dato_errato` · `segnatura` · `altro` · `localizzazione` |
| `campo` | code of a datum on the card (mandatory for `dato_errato`, forbidden for `localizzazione`): a registry key, `particolarita_fuoco`, `componenti` (a member is missing or extra), or `parente.<n>.<datum>` with `n` = `N_Parenti` and datum one of `parentela`, `sesso`, `eta`, `stato_civile`, `particolarita`. The list is in `packages/shared/src/campi.ts` |
| `valore_attuale`, `valore_proposto` | max 500 characters (`valore_proposto` required for `segnatura`); for `localizzazione` the `valore_attuale` sent by the client is ignored (§ 6.5) |
| `note` | max 2000 characters (for `altro` and `localizzazione`, `valore_proposto` or `note` is required) |
| `email` | valid email, mandatory |
| `immagine` | optional: base64 JPEG, max 400 kB once decoded (§ 6.3) |
| `website` | honeypot: if filled in, the request is silently discarded |

Response: `201 {"id": 57, "stato": "nuova", "immagine_scartata": false}`. The IP is not stored in clear but as a hash with `SEGNALAZIONI_SALT`; for IPv6 the `/56` network counts, as in the rate limits. Without `SEGNALAZIONI_SALT` in production the hash is not computed: the user report is still saved, only the in-memory limit of 5 per hour remains, and an error appears in the logs.

The rules are in the zod schema of `segnalazione.controller.ts`. For the types `dato_errato` and `altro`, `id_registrazione` is forbidden too: a place is given only with `localizzazione`.

### 6.2 Lifecycle

```mermaid
stateDiagram-v2
    [*] --> nuova: POST /api/segnalazioni
    nuova --> in_esame: panel
    nuova --> accettata: panel
    nuova --> respinta: panel
    in_esame --> accettata: panel
    in_esame --> respinta: panel
    accettata --> in_esame: panel (withdraws the shelfmark)
    respinta --> in_esame: panel
    accettata --> [*]
    respinta --> [*]
```

State values: `nuova` (new), `in_esame` (under review), `accettata` (accepted), `respinta` (rejected).

- The **panel** also reopens a report already decided. The `PATCH` accepts any transition.
- `decisa_at` is the date of the decision; reopening the report clears it.
- Effects for `tipo = segnatura`: on becoming `accettata`, the *portata* shelfmark is published in `fuoco_segnature`. On leaving `accettata`, if it was the published one, the latest other shelfmark still accepted for the same household becomes visible again; if there is none, the household is left without one. All of this runs in a transaction with `SELECT … FOR UPDATE`.
- For `dato_errato` and `altro` only the state changes: the datum is corrected from the panel or from the card on the site (§ 6.6).
- For `localizzazione` only the state changes: the coordinates in `luoghi_geo` are not modified (§ 6.5).

### 6.3 Attached image

A user report can carry an image of the document. The browser reduces it (long side 1600 px, then lower quality and size until it fits in 400 kB); redrawing it also drops the metadata, GPS position included. The server accepts only bytes that really are a JPEG, otherwise it responds `400`.

- It is stored in the `segnalazione_immagini` table (migration `031`), kept separate so that lists and searches do not read it.
- Only the editors see it, through `GET /api/admin/segnalazioni/:id/immagine`. It is never published.
- It is deleted in the same transaction as the decision. Reopening the report does not bring it back.
- All images together take up at most 100 MB. Beyond that, or if saving fails, the report is still valid and the response has `immagine_scartata: true`; the form tells the reporter.

Nobody is notified of a new report: the FormSubmit notifications and the Accept/Reject links have been removed. The editors open the panel.

### 6.4 `/admin` panel and editors' API

Each editor has a personal random token; the database (table `redattori`) stores only its SHA-256. There are two roles: a `base` editor moderates, corrects the data and sees the statistics; an `admin` also manages access, system and cache. The first admin is appointed from the command line, with the full database user:

```bash
npm run db:redattore -w catasto-backend -- aggiungi "Name Surname"  # add: shows the token only once
npm run db:redattore -w catasto-backend -- elenco                   # list
npm run db:redattore -w catasto-backend -- revoca 3                 # revoke: effective from the next request
npm run db:redattore -w catasto-backend -- ruolo 3 admin            # role: admin or base
npm run db:redattore -w catasto-backend -- riattiva 3               # reactivate, with a new token
```

The `/admin` page exchanges the token for a cookie `HttpOnly; Secure; SameSite=Strict; Path=/api/admin`, valid for 30 days. Because of `Secure`, the panel works only over HTTPS (and on `localhost`). Signing out deletes the cookie but does not invalidate the token: revoke a compromised token. Scripts use `Authorization: Bearer <token>`. Without a valid token the routes respond `401`.

| Method and path (under `/api/admin`) | Function |
|---|---|
| `POST` · `GET` · `DELETE /sessione` | sign in (`{"token": "…"}`), current editor, sign out |
| `GET /segnalazioni?stato=&tipo=&q=&page=` | 50 per page, most recent first; identical reports still open are a single row, the first to arrive, and `copie` says how many others there are; `conteggi` counts the rows per state |
| `GET /segnalazioni/:id` | detail: the household as it is now, current position of the place, internal note, copies, decisions with their author |
| `GET /segnalazioni/:id/immagine` | attached image (§ 6.3); `404` if there is none |
| `GET` · `PATCH /fuochi/:id` | raw values, option lists and previous changes of a household; correction (§ 6.6) |
| `PATCH /segnalazioni/:id` | `{ "stato", "stato_atteso", "nota_interna"?, "chiudi_copie"? }` |
| `GET /statistiche?giorni=7\|30\|90\|365` · `GET /qualita` | statistics and completeness of the data (§ 6.7) |
| `GET` · `POST /redattori` | *admin*: list with activity, last access and history; new editor (`{"nome", "ruolo"}`), with the token in the response |
| `PATCH /redattori/:id` | *admin*: `nome` (name), `ruolo` (role), `attivo: false` (suspend) |
| `DELETE /redattori/:id` | *admin*: deletes an editor who never worked in the panel, otherwise `409` |
| `POST /redattori/:id/token` | *admin*: new token, the previous one stops working; reactivates a suspended editor |
| `GET /sistema` | *admin*: version, database, migrations, variables set or missing, never their values |
| `POST /cache` | *admin*: clears the caches (§ 4.15) |

```bash
# Accept report 57 and reject the identical copies still open
curl -X PATCH -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"stato":"accettata","stato_atteso":"nuova","chiudi_copie":true}' \
  https://catasto.example.org/api/admin/segnalazioni/57
```

- **`stato_atteso`** is the state read before deciding. If it has changed in the meantime the response is `409` and nothing is written.
- **Copies.** Two reports are identical when type, subject, field and proposed value are the same, letter case included. With `chiudi_copie` the copies become `respinta` with the note "Copia della segnalazione #57", even if 57 is accepted: if they stayed accepted, withdrawing it would make a copy visible again.
- **Log.** Each change of state adds a row to `modifiche` (state before and after, date, editor), in the same transaction. `ModificheModel` is the only code that writes to it, and the sites' limited user can only add rows. The origin `email` appears only in rows written when the links existed.
- **Roles.** `requireAdmin` protects all admin routes together (`403`). An admin cannot change their own role or suspend themselves: since operations lock the rows of the active admins and check the author again, at least one always remains. Only someone who is not an author in the log can be deleted (`eliminabile`), otherwise `409`: those who have worked are suspended. Every operation on access is in the log with `entita = 'redattore'`, without the token.
- **Personal data.** Email and IP hash are deleted 6 months after the decision (`decisa_at`). The check runs on every new report and when the list is opened.

### 6.5 Location reports

The `localizzazione` type ("Localizzazione errata", wrong location) reports that a map place is in the wrong spot. It concerns a place (`id_registrazione`), not a household: `id_fuoco` stays `NULL`. Migration `008` adds the value to the `tipo` enum, the `id_registrazione` column and the `idx_segnalazioni_luogo` index. There is no foreign key to the dump tables, which a reimport recreates: the service checks that the place exists.

**Validation.** For `localizzazione`, `id_registrazione` and at least one of `valore_proposto` and `note` are required; `id_fuoco` and `campo` are forbidden. For the other types `id_registrazione` is forbidden. A place that does not exist gives `400` and nothing is written.

**Current position.** The server writes it in `valore_attuale`, reading it from `luoghi_geo`: the client cannot supply it. The format is `43.770100, 11.105200 (approssimata; Lastra a Signa)`: latitude and longitude with six decimals, then certainty (`sicura`, `località`, `approssimata`, `solo piviere`, `non trovata`) and modern name, when present. A place without coordinates gives `non localizzato`, with the same details in brackets. If the `luoghi_geo` table does not exist (migrations `006`–`007` not applied) the place counts as not located and the report does not fail. `valore_proposto` is the user's free text.

**Moderation.** The panel shows the place, its current position and the proposed one. Accepting or rejecting changes only the state: the coordinates do not change on their own.

**Correction.** The complete flow:

1. The user reports the place from the map.
2. The editors decide from the panel (§ 6.4).
3. If the proposal is right, the editors bring the correction into `luoghi_geo` with `db:import-luoghi` (§ 11.4): the row becomes `revisionato = 1` and a later automatic migration does not overwrite it.

### 6.6 Correcting the data

A logged-in editor corrects a household and its family from the card on the site or from a user report. `CorrezioneService` is the only code through which editors write to `fuochi` and `parenti`.

```json
PATCH /api/admin/fuochi/1234
{
  "modifiche": [
    { "campo": "imponibile", "prima": 120, "dopo": 210 },
    { "campo": "parente.3.eta", "prima": null, "dopo": 7 }
  ],
  "motivo": "Read on folio 12r",
  "id_segnalazione": 57
}
```

- **Correctable data** (`CAMPI_CORREGGIBILI` in `campi.ts`): name, volume, folio, the five economic values, the list entries and the five data of each member. Values are the raw ones in the database, so for a list entry the id. The place is not changed here, because it determines series, quarter and point on the map; the shelfmark of the *portata* is published by accepting its report. Adding or removing a member is not possible.
- **All or nothing.** The rows are locked and each `prima` (before) is compared in Node with the current value: the SQL collation ignores case and accents and would hide a conflict. If one has changed the response is `409` and nothing is written.
- **Log.** Each changed datum is a row of `modifiche` with values, reason, editor and report, if any. The household has `entita = 'fuoco'` and key `1234`, a member `entita = 'parente'` and key `1234/3`.
- `motivo` (reason) is mandatory. After saving, the caches are cleared. Correcting does not change the state of the report: that is decided separately.

`GET /api/admin/modifiche?q=&page=` lists the changes to households and members, 50 per page, most recent first. `q` searches the name, the reason and the editor, or by household number. List entries are returned as labels. `id_segnalazione` is `null` when the editor made the change on their own initiative; `redattore` is `null` for corrections made by a migration.

### 6.7 Visits, statistics and data quality

**Collection.** The site sends events with `sendBeacon` to `POST /api/visite`: a list of `{ "evento", "valore" }` (event, value), at most 50. The allowed events and values are in `packages/shared/src/statistiche.ts`; anything else is discarded. The searched text, names and the referring address are never recorded; only the referring domain is kept. Declared robots and Vercel previews do not count. The response is always `204`: an error in the counters does not affect the site.

**Storage.** `statistiche_giorno` holds only totals per day (Rome time), event and value. Referring domains are at most 200 per day, then `altro` (other).

**Estimated visitors**, off until `VISITATORI_STIMATI` is `true`. A hash of IP and browser with a random key of the day tells whether that visitor has already been seen today. Keys and hashes of past days are deleted at the first visit of the day and when the statistics are opened; the total remains. This is processing of personal data, so the privacy notice must describe it before it is turned on.

**Reading.** `GET /api/admin/statistiche` compares the period with the previous one of equal length; work per editor (`per_redattore`) is there only for admins. `GET /api/admin/qualita` counts what is missing: *portata* shelfmarks, occupations, members, ages, positions, English labels.

---

## 7. Translations (`lang=en`)

### 7.1 Scope

The site has an English version: the frontend adds `?lang=en` to every request when English is active (in Italian it sends nothing). Only `en` is recognised; any other value, or none, means Italian and never causes an error.

**What is translated.** Only the labels of the dump's lookup tables (translations are derived data; the source value remains the Italian one). Ids, filters and search semantics stay identical. Places (territorial series, quarters, *pivieri*, *popoli*) and personal names are proper names and stay in Italian, as do error messages.

| Endpoint | Translated fields |
|---|---|
| `GET /api/filters` | `bestiame`, `rapporto`, `immigrazione`, `mestieri`, `particolaritaParente`, `casa` (`mestieri`, `casa` and `particolaritaParente` re-sorted by translated label) |
| `GET /api/catasto`, `POST /api/catasto/query` | `mestiere`, `bestiame`, `immigrazione`, `rapporto_mestiere`, `casa`, `particolarita_fuoco` |
| `GET /api/catasto/export`, `POST /api/catasto/query/export` | as for the table, plus the family member fields; column headers and metadata too |
| `GET /api/catasto/sidebar` | `mestiere` |
| `GET /api/parenti/:id` | `parentela_desc`, `sesso`, `stato_civile`, `particolarita` |
| `GET /api/mestieri` | `Mestiere` (re-sorted) |

A value with no translation stays in Italian. The table's SQL sorting (`sort_by=mestiere`) still follows the Italian label.

### 7.2 Table and migrations

**`traduzioni_lookup` table** (migration `002`): `tabella` (name of the dump table: `mestieri`, `bestiame`, `rapporto_mestiere`, `immigrazione`, `casa`, `particolarita_fuoco`, `particolarita_parenti`, `rapporti_parentela`, `sesso_parenti`, `statocivile_parenti`), `valore_it`, `lingua` (`en`), `valore`. The key is the **Italian label**, not the id: the table lives outside the dump, survives re-imports and can be filled without knowing the ids. Matching ignores case, accents and extra spaces (collation `utf8mb4_unicode_ci` in the DB, the same normalisation in the backend).

**Seed** (migration `003`): about 590 translations of plausible values — sex, marital status, kinship, house, employment relation, livestock, immigration, particularities, and about 250 spellings of occupations from the vocabulary of the Florentine Catasto of 1427/30 (Herlihy and Klapisch-Zuber, *Les Toscans et leurs familles*). Rows that do not match dump values are harmless; `INSERT IGNORE` does not overwrite translations already corrected.

**Actual labels** (migration `004`): the dump uses long descriptions ("arte della lana, lanaiolo, ritagliatore, …"), which the `003` seed did not catch. `004` translates the 226 labels exported from the production database with `db:export-traduzioni` (all lookup tables) and, unlike `003`, updates rows already present. It works the same on MySQL and TiDB.

**Cache.** Translations are kept in memory for 10 minutes per language (the cached Italian copy of the filters is never modified: translation works on a copy). If the table does not exist (migration not applied) or the DB returns an error, responses stay in Italian instead of failing with a 500.

### 7.3 Completing the translations

The editors work on a `tabella,valore_it,valore_en` CSV:

```bash
# distinct dump values still without a translation (--tutte: translated ones too)
npm run db:export-traduzioni -w catasto-backend -- mancanti.csv
# once the valore_en column is filled in, import (empty rows ignored, existing ones updated)
npm run db:import-traduzioni -w catasto-backend -- mancanti.csv

# from the build (container)
node backend-catasto/dist/scripts/export-traduzioni.js > mancanti.csv
node backend-catasto/dist/scripts/import-traduzioni.js mancanti.csv
```

The CSV follows RFC 4180 (fields with commas or quotes enclosed in double quotes). The import is transactional, and the backend sees the new translations within 10 minutes.

---

## 8. Migrations

The Archive dump (`init/Catasto.sql`) contains the historical data (source data). The application tables (`segnalazioni`, `fuoco_segnature`, `traduzioni_lookup`, `luoghi_geo`, `schema_migrations`) are created by the runner in `src/scripts/migrate.ts`, which applies, in order, the `migrations/*.sql` files not yet recorded. Migration `008` alters `segnalazioni` (§ 6.5).

The table search reads `fuoco_segnature`: without migrations it responds 500.

- **Docker**: the backend container applies any missing migrations at every start, before launching the server. If a migration fails the container stops (and compose restarts it): the error is in `docker compose logs app`.
- **Several instances**: the runner takes the MySQL lock `catasto_migrations` (`GET_LOCK`) before reading `schema_migrations`. If several instances start together, one applies the migrations and the others wait, then find them already recorded. The maximum wait is `MIGRATION_LOCK_TIMEOUT` seconds (default 300); beyond that, the runner exits with an error.
- **Development**: run them by hand.

```bash
# development (reads backend-catasto/.env)
npm run db:migrate -w catasto-backend

# container, by hand (not normally needed)
docker compose exec app node backend-catasto/dist/scripts/migrate.js
```

### 8.1 Special age codes

The source ([ACRH 7458](https://journals.openedition.org/acrh/7458), column `A1`) gives ages in completed years, with five codes. Migration `014` translates the two that are not ages; the others stay in the database and the frontend explains them:

| Code | Meaning | People | In the database after `014` | In the portal |
|---|---|---|---|---|
| 89 | under one year | 8,783 | `0` | "under 1 year" |
| 79 | age not declared or unknown | 5,250 | `NULL` | "-", counted among ages not stated |
| 81 | 79 or 81 | 97 | `81` | "79 or 81" |
| 91 | 89 or 91 | 16 | `91` | "89 or 91" |
| 99 | 99 or over | 88 | `99` | "99 or over" |

In searches, averages and the pyramid, 81, 91 and 99 count as numbers. Migration `014` also fixes typos in twelve lookup labels and adds the translations under the new keys.

> **Caution** — Migration `014` alters dump tables. If the dump is reimported while keeping `schema_migrations`, the codes come back and the runner skips the migration: delete its row (`DELETE FROM schema_migrations WHERE name = '014_eta_codici_speciali.sql';`) and run `db:migrate` again. Running it again is safe.

### 8.2 Names cut to 10 letters

`Nome_Fuoco` joins given name, patronymic and surname. In the dump the first two almost always stop at 10 letters, and longer ones are cut: `FILIPPO BRUNELLESC` is Filippo di Brunellesco, the architect. The column is not the cause (`varchar(255)`).

Migration `025` completes **Brunellesco** in households 7696, 8232 and 8242. The other names stay as in the source: 128 forms end in a consonant (`BALDASSARR`, `GIOVANNELL`) and are certainly cut, but the missing vowel is not always certain. Those cut after a vowel cannot be told apart from complete 10-letter names.

Migration `025` alters a dump table too: after a reimport, the caution about `014` applies (§ 8.1).

### 8.3 Names corrected from a report

Accepting a wrong-data report only changes its status: the data is corrected by a migration, which checks the expected value before changing it.

Migration `026` corrects household 55915 (Montagna di Pistoia, Com. Piteglio, vol. 265, fol. 536): `GIOVANNI RUTELLINI` becomes `GIOVANNI ANTELLINI`. After a reimport of the dump, the caution about `014` applies (§ 8.1).

---

## 9. Environment variables

| Variable | Default | Use |
|---|---|---|
| `PORT` | `3005` | HTTP port |
| `NODE_ENV` | — (`production` in the Docker image) | In production, masks 5xx errors and stops the startup if `SEGNALAZIONI_SALT` still has the example value from the repository |
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | — | MySQL connection |
| `DB_PORT` | `3306` | |
| `DB_SSL` | `false` | `true` enables TLS ≥ 1.2 with certificate verification |
| `DB_CONNECTION_LIMIT` | `50` (`5` on Vercel) | max pool connections per process / function instance |
| `DB_QUERY_TIMEOUT` | `10` | seconds after which the database stops a search: `422` with a message. `0` = no limit. Exports have their own 5-minute limit; at most two statistics requests are computed at a time per process |
| `STATIC_DIR` | not set | Frontend build folder to serve alongside the API (set in the Docker image; empty in development and on Vercel) |
| `CORS_ORIGIN` | empty = all origins | Allowed origins, comma-separated |
| `TRUST_PROXY` | not set | Number of reverse proxies in front of the backend (empty if the port is exposed directly, usually `1` behind a proxy, `1` on Vercel). Also accepts `true`/`false` or names such as `loopback`, but `true` trusts any `X-Forwarded-For`: use a number |
| `SEGNALAZIONI_SALT` | to be set in production | Salt for the IP hash; without it, the per-IP report limit stored in the database does not work (§ 6.1) |
| `VISITATORI_STIMATI` | — | `true` turns on the estimate of distinct visitors (§ 6.7) |
| `COMMIT_SHA` | — | Version shown in the panel, written by the Docker image build. On Vercel `VERCEL_GIT_COMMIT_SHA` applies |
| `EXPORT_MAX_ROWS` | `100000` | Maximum number of households in an export; above it, `400` with a message |
| `FILTERS_CACHE_TTL` | `3600` | Lifetime in seconds of the filter options cache; `0` = no expiry. To clear it at once: `POST /api/admin/cache` |
| `SHARED_STATE` | empty = `memory` | What goes through the database: `cache` cache invalidation (a single instance, but a database shared with another site), `mysql` rate limiting as well (several instances) (§4.3, §4.15). Any value other than `memory`/`cache`/`mysql` stops the startup |
| `MIGRATE_ON_START` | `true` | Docker image only: `false` skips migrations at startup (§8), for a limited database user |
| `MIGRATION_LOCK_TIMEOUT` | `300` | Seconds to wait for the migration lock (§8) |

Full production example, with fictitious values: [`.env.prod.example`](../../.env.prod.example).

---

## 10. Scripts and tests

### 10.1 Commands

| Command (in `backend-catasto/`) | Effect |
|---|---|
| `npm run dev` | `tsx watch src/server.ts` |
| `npm run build` | `tsup` → `dist/server.js` and `dist/scripts/*.js` (migrations, translations export/import, places export) |
| `npm start` | starts `dist/server.js` |
| `npm run db:migrate` | migrations from source (`tsx`) |
| `npm run db:migrate:prod` | migrations from the build |
| `npm run db:export-traduzioni [-- file.csv]` | CSV of lookup values without an English translation |
| `npm run db:import-traduzioni -- file.csv` | imports the filled-in CSV into `traduzioni_lookup` |
| `npm run db:export-luoghi [-- file.csv]` | CSV of places (`id_registrazione`) with unmerged names, original source codes, number of households and anomaly warnings (§ 11.1), for locating them on the map |
| `npm run db:import-luoghi -- file.csv [--automatico] [--sql]` | Imports place coordinates into `luoghi_geo` (§ 11.4) |
| `npm run repetti:luoghi -- <repetti_data folder> [file.csv]` | CSV of places from Repetti's Dictionary with attributes and coordinates, known or computed from the distance (§ 11.2); does not use the database |
| `npm run toponimi:punti -- RETORE.dbf punti.csv [wikidata.csv]` | CSV of georeferenced place names from RETORE and of Wikidata churches (§ 11.3); does not use the database |
| `npm run repetti:abbina -- luoghi.csv repetti-luoghi.csv [file.csv] [--punti=punti.csv]` | Matching of catasto places with Repetti entries and place names, with proposed coordinates and certainty (§ 11.3); does not use the database |
| `npm run repetti:differenze -- before.csv after.csv [file.csv]` | Places that change between two matchings, most displaced first (§ 11.3); does not use the database |
| `npm run lint` | ESLint, with the shared `eslint.config.base.mjs` configuration at the root |
| `npm test` | unit tests (`vitest run`, mocked database) |
| `npm run test:integration` | integration tests on a real MySQL or TiDB (see below) |

### 10.2 Unit tests

The **unit tests** (vitest, database always mocked) cover the simple and AST query builders (including geographical lists, stable sorting and over-nested ASTs), search controllers, middleware (editors' access, errors), `validation.ts`, the filter options cache, user report state changes (with restoration of the previous shelfmark), creation validation (including the `localizzazione` rules), creation of a location report with the current position (`segnalazione.create.test.ts`), saving the image, JPEG checks, `TRUST_PROXY`, the manifest's `toPages`, the *portata*→volume association and translations (`lang` parsing, normalisation, fallback, cache, export/import CSV).

### 10.3 Integration tests

The **integration tests** (`test/integration/`) run the compiled queries on a real database, MySQL 8 or TiDB: the setup drops all the tables of the given database, loads the test dump `test/fixtures/catasto-fixture.sql` (a few households chosen for edge cases) and applies the migrations with the same runner as production. The database is given **only** through `TEST_DB_*` variables, never the backend's `DB_*` ones, and its name must contain `test`:

```bash
# backend-catasto/.env.test (ignored by git)
TEST_DB_HOST=127.0.0.1
TEST_DB_USER=catasto
TEST_DB_PASSWORD=catasto
TEST_DB_NAME=catasto_test

npm run test:integration -w catasto-backend
```

The tests in `admin.test.ts` cover the `/api/admin` routes from sign-in to revocation: a shelfmark accepted with its copies, the `409` conflict, the log, the deletion of personal data and the rows written by migration `027`. The tests in `segnalazioni.test.ts` create a location report on a place of the test dump, check the stored current position and that accepting it leaves `luoghi_geo` unchanged, and that a non-existent place gives `400`. `correzione-luoghi.test.ts` runs migrations `012` and `013`, also twice in a row, on temporary tables holding the dump rows they concern.

`eta-codici.test.ts` runs migration `014`, also twice in a row, on temporary tables holding the codes and labels of the real dump. `nomi-tagliati.test.ts` does the same with `025` and checks that only the three expected names change, `nome-giovanni-antellini.test.ts` with `026` and its single household.

`posizione-san-miniato.test.ts` runs migration `015` on the real coordinates of `007` and `011`, in a temporary table, and checks that only the 19 expected places move. `posizione-luoghi-sbagliati.test.ts` does the same with `016` and its 55 places, with `017` and its 72, with `018` and its 92, with `019` and its 46 and with `020` and its 140.

`posizione-porte-prato.test.ts` runs `021` in the same way and checks that only the eight gates of Prato move, each to a point of its own. `posizione-contado-prato.test.ts` does the same with `022` and its 22 places, and checks that none is left on the point of the city. `posizione-tutto-il-contado.test.ts` runs `023` after all the previous ones and checks the 238 places, their certainties, those read on CASTORE and the few shared points. `posizione-firenze-san-miniato.test.ts` runs `024` and checks its 27 places: the eight parishes outside the walls leave the point of the city, each for its own gate.

In CI they run in two jobs, one with the `mysql:8.0` service and one with `pingcap/tidb`, the production database. A test that needs a temporary table uses `nascondiConTemporanea` (`tabelle-temporanee.ts`): TiDB does not accept `ALTER TABLE` on temporary ones.

---

## 11. Known limitations

The issues raised by the September 2026 code review have been fixed; the history is in [Code review](code-review.md). One behaviour remains worth knowing:

| Area | Description |
|---|---|
| Several instances | With `SHARED_STATE` empty, rate limiting and caches are per process: with several instances the limits apply per instance and cache invalidation only reaches the instance that receives it. Set `SHARED_STATE=mysql` (§9). The statistics (60 s) and IIIF manifest caches remain per instance anyway: they expire on their own. |

### 11.1 Places and anomalies in the geographic data

The map uses `id_registrazione` (the full series/quarter/piviere/parish combination) as its place: in the city the gonfalone, which the dump stores in `id_piviere`; in the countryside the parish; in towns with a single record the whole town. The anomalies listed here are **not** corrected in the historical data (except for households in the wrong place, below): the map handles them, and `db:export-luoghi` lists them in the `avvisi` column (function `avvisiLuogo` in `utils/luoghi-csv.ts`, reusable by the API). Figures from the February 2026 dump after migration `012`:

| Warning | Places | Households | Description and handling |
|---|---|---|---|
| `quartiere_mancante` | 0 | 0 | Series 1: before `012` the Santo Spirito gonfaloni (Nicchio, Ferza, Drago verde) had a NULL `id_quartiere`. |
| `luogo_aggregato` | 15 | 3,125 | Neither piviere nor parish (Cortona, Arezzo, Montepulciano, part of San Gimignano and Colle): all households fall on a single point, to be stated in the place card. |
| `senza_fuochi` | 16 | 0 | Places with no recorded households: not shown on the map, and their original codes are empty. |

The original codes (`old_*`) come from the households, which all carry the same ones for a given place. `t_mappa_conversione` is not used: it is shifted and gives different codes for 514 places out of 1,740.

Another known anomaly, without a per-row warning: `t_quartieri` contains duplicates (4 and 5 Santo Spirito, 2 and 6 Santa Maria Novella), irrelevant to the map since the unit is `id_registrazione`.

**Households in the wrong place.** Every household keeps the source codes (`Serie_Fuoco`, `Quartiere_Fuoco`, `Gonfalone_Fuoco`, `Popolo_Fuoco`), but in the dump `id_registrazione` comes from `t_mappa_conversione`, which is shifted in some spots. Migration `012` moves 3,351 households back to the place given by the [code of localities](https://journals.openedition.org/acrh/7458) published with the source; only the place changes, not names, volumes, folios or amounts:

| Households | Before | After |
|---|---|---|
| 2,820 | Florence 1427, Santo Spirito: Scala, Nicchio, Ferza and Drago verde under Nicchio, Ferza, Drago verde and Carro | Each in its own gonfalone; Scala is place 1754 |
| 469 | 19 communes of the podesteria of Lari and Crespina under Pisa chapels, communes of Peccioli and Colleoli | Each in its own commune (1398–1416) |
| 60 | Pisa's "Cittadini salvatici" under the chapel of San Chimento | Place 1755 |
| 1 | San Gimignano under Santa Croce | City of San Gimignano (1647) |
| 1 | Florence 1428-1429, San Giovanni without a gonfalone, under Nicchio | Place 1756 |

`t_mappa_conversione` stays as in the dump. There are now 1,756 places. Migration `013` brings `luoghi_geo.chiave_nomi` of Nicchio, Ferza and Drago verde in line with the added quarter. Both can be run again with no effect.

### 11.2 Places from Repetti's Dictionary

Places in the countryside and the wider dominion are located starting from Emanuele Repetti's *Dizionario geografico fisico storico della Toscana* (1833–1846), in the CC0 data of [joeyates/repetti_data](https://github.com/joeyates/repetti_data): five volumes of entries and `coordinates.json` with coordinates for about 2,000 places, mostly entered by hand.

```bash
git clone --depth 1 https://github.com/joeyates/repetti_data.git
npm run repetti:luoghi -w catasto-backend -- repetti_data repetti-luoghi.csv
```

The script does not use the database (`utils/repetti.ts`, with tests). From each entry's heading ("Villata [...] nel piviere di S. Pietro in Bossolo, Comunità e circa 4 miglia toscane a grecale di Certaldo, Giurisdizione di Castel Fiorentino, Diocesi e Compartimento di Firenze") it extracts type, dedication, piviere, community, jurisdiction, diocese, compartment and the distance from a reference place; it skips cross-references ("Vedere ..."), which it uses instead as alternative names of the target entry.

**Coordinates.** Those of `coordinates.json` (`fonte_coordinate` = `manual`, `text`) or, when missing, computed from the distance (`distanza`): one Tuscan mile = 1.6537 km, directions from the eight-point wind rose, compound ones included ("grecale-levante"). Among homonymous reference places the choice goes by valley (the entry's context), then identical title, diocese and entry length; common nouns ("del Borgo", "di questa città") are not resolved. Points of `coordinates.json` found to be wrong are corrected in `CORREZIONI` (`utils/repetti.ts`), before any computation: San Miniato, Pescia, Poggibonsi, Borgo a Buggiano, Vinci, Subbiano and Monte Petroso.

Results on the 2026 data (5,663 place entries out of 9,370):

| | Entries |
|---|---|
| With coordinates | 3,708 (1,940 from `coordinates.json`, 1,768 computed from the distance) |
| Reference not found / ambiguous | 331 / 10 |
| `coordinate_incoerenti` (known coordinates more than 10 km from the position computed from the text) | 118 |

**Accuracy.** Where coordinates are known, the position computed from the text is off by a median 2.4 km (75th percentile 4.8 km, 90th percentile 12 km). `coordinate_incoerenti` entries have an error in the starting coordinates (wrong homonym, badly converted longitude from the text) or in the text: review them before use. Computed positions are approximate to about a kilometre and must be shown as such on the map.

### 11.3 Matching the catasto with Repetti and place names

```bash
npm run db:export-luoghi -w catasto-backend -- luoghi.csv
npm run toponimi:punti -w catasto-backend -- RETORE.dbf punti.csv wikidata.csv
npm run repetti:abbina -w catasto-backend -- luoghi.csv repetti-luoghi.csv abbinamenti.csv --punti=punti.csv
npm run repetti:differenze -w catasto-backend -- previous-matches.csv abbinamenti.csv differenze.csv
```

`repetti:abbina` (`utils/abbina-luoghi.ts`, `utils/pivieri.ts`; it does not use the database) proposes coordinates for each catasto place, with a **certainty** level:

| Certainty | Meaning |
|---|---|
| `sicura` | Parish (popolo): saint and locality in the same place name, within the piviere, or a Repetti entry with known coordinates and the same dedication. Other places: Repetti entry with known coordinates (`coordinates.json`), confirmed by the piviere or by proximity to the pieve (15 km; 30 km for communes and podesterie), with no tied candidates |
| `localita` | Parish: the village was found but not the church. The Repetti entry has another dedication or none, or only the locality's place name exists |
| `approssimata` | Entry found but with coordinates computed from the distance, no piviere confirmation, tied with others, inconsistent coordinates, far from the pieve (up to 40 km) or in disagreement with the church found (`fonti_discordi`) |
| `solo_piviere` | Place not located: coordinates of the pieve, of the higher unit, of the town (urban chapels and contrade) or of the centre of the piviere's parishes |
| `non_trovata` | Neither the place nor the higher unit; Florence's gonfaloni (`gonfalone_firenze`), which the map shows separately (`firenze`, § 4.18) |

**Names.** The parish name is split into dedication and locality ("Pop. S. Donato a Legnone e Bagnolo" → S. Donato; Legnone, Bagnolo); Repetti candidates are entries carrying that name in the title, its variants, cross-references or as a cited parish. Comparison ignores case, accents, `J`/`I`, inner spaces and articulated prepositions, and treats saints' spellings as equal (Piero/Pietro, Agnolo/Angelo, Iacopo/Giacomo...). The pieve acts as a constraint; ties are broken by piviere, dedication, series name (e.g. "Val di Nievole") and known coordinates. Urban chapels are searched only within 4 km of the town.

**Place names.** With `--punti` parishes are also searched among the georeferenced place names prepared by `toponimi:punti`:

- **RETORE**, the Regione Toscana's regional place-name repertory, CC BY licence: `RETORE.dbf` in the [shapefile](http://www502.regione.toscana.it/geoscopio/download/tematici/repertorio_toponomastico_regionale/REpertorioTOponomasticoREgionale.zip) (85 MB). It gathers names from the historical cadastres, the IGM maps, the technical map and the modern cadastre; many labels from the historical cadastres are literally "Popolo di S. ...". Its field pointing to Repetti (`repetti_id`) is not used: it contains wrong matches.
- **Wikidata** (CC0, optional): places of worship, as CSV from <https://query.wikidata.org> with this query.

```sparql
SELECT ?i ?l ?c WHERE {
  SERVICE wikibase:box { ?i wdt:P625 ?c .
    bd:serviceParam wikibase:cornerSouthWest "Point(10.2 42.9)"^^geo:wktLiteral ;
                    wikibase:cornerNorthEast "Point(12.2 44.25)"^^geo:wktLiteral . }
  VALUES ?k { wd:Q16970 wd:Q317557 wd:Q1509716 wd:Q44613 wd:Q160742 wd:Q3575878 wd:Q108325 }
  ?i wdt:P31 ?k ; rdfs:label ?l . FILTER(lang(?l) = "it")
}
```

Source and licence are cited in the map's note: CC BY requires attribution.

**Centre of the piviere.** The name of the pieve is not enough: "Decimo", "Sesto", "Ripoli", "Sillano" have homonyms all over Tuscany, and a wrong pieve moves all its parishes. In the pivieri of the Florentine countryside the parishes choose: each votes for the points carrying its name (a church counts twice as much as a bare locality, common names count less) and the centre is where they cluster within 8 km. The centre is valid only with at least 3 agreeing parishes, half of the voters and a clear lead over the best distant alternative; then the homonymous pieve near the centre is taken, if there is one. On the February 2026 dump 84 pivieri out of 91 have a centre, and in 19 the pieve changes. Vicariates, leagues and communes do not vote: they carry the name of a known town.

Results on the February 2026 dump with the corrections of `012` (60,976 households, 1,756 places), in places:

| Certainty | Repetti only (`007`) | With place names (`011`) | of which parishes, before | of which parishes, after |
|---|---|---|---|---|
| `sicura` | 467 | 597 | 244 | 374 |
| `localita` | — | 256 | — | 256 |
| `approssimata` | 546 | 314 | 317 | 83 |
| `solo_piviere` | 525 | 400 | 263 | 140 |
| `non_trovata` | 218 | 189 | 31 | 2 |

In households, before (`007`) and after (`011`):

| Certainty | Excluding Florence (50,972 households), before | After | Parishes of the Florentine countryside (19,340 households), before | After |
|---|---|---|---|---|
| `sicura` | 39.9% | 45.1% | 35.9% | 50.0% |
| `localita` | — | 9.1% | — | 24.0% |
| `approssimata` | 24.9% | 16.1% | 31.1% | 7.1% |
| `solo_piviere` | 28.0% | 23.6% | 29.7% | 18.7% |
| `non_trovata` | 7.2% | 6.0% | 3.3% | 0.2% |

The 189 `non_trovata` include Florence's 49 places (10,004 households). Parishes sharing their point with another parish drop from 205 to 68.

**Accuracy.** For parishes whose Repetti entry has known coordinates and the same dedication, the place name found without using that entry is a median 0.3 km away for saint and locality (76 parishes, 96% within 2 km) and 0.2 km for the locality alone (31 parishes, 90% within 2 km). These are the easiest parishes: the error may be larger for the others.

For each place the CSV lists the source, the chosen entry, the pieve, the distance from the pieve, alternative candidates with scores and the reason for the certainty: it must be reviewed by hand before import. `repetti:differenze` compares two matchings and keeps only the places that change, most displaced first, with the previous values; its CSV is imported like the matching one.

### 11.4 Coordinates in the database: `luoghi_geo`

Migration `006` creates `luoghi_geo` (outside the dump, like the other application tables): one row per `id_registrazione` with `lat`, `lng`, `certezza`, `nome_moderno`, `fonte`, `chiave_nomi` (series|quarter|piviere|parish at matching time, to detect renumbering after a reimport), `note` and `revisionato`. Migration `007` fills it with the automatic matches of § 11.3, not reviewed: the map prototype works as soon as the migrations are applied. Migration `010` adds the `localita` certainty and `011` updates only the places that change with the place names and the centres of the pivieri (§ 11.3). `015` moves San Miniato to its place: the two terzieri, the 15 countryside places that take its position and the two computed from it, Leporaia and Montebicchieri. `016` corrects 55 places set on the wrong point (degrees misprinted in Repetti, homonyms mixed up, and places that took their position), checked one by one and therefore `revisionato = 1`. `017` does the same with 72 places mixed up with a homonym outside their district; three that cannot be found become `non_trovata`. `018` moves the places of the Pisan countryside to their own villages, since most of them were on the point of the main town of their podesteria, and corrects the last 12 homonyms: 92 places, one of which becomes `non_trovata`. `019` does the same with 46 places in the countryside of Arezzo, Cortona and Castiglion Fiorentino; the point of Montepetroso comes from OpenStreetMap, because RETORE does not have its name. `020` covers 140 places: 122 had no point and 18 were misplaced, almost all around San Gimignano. 17 of them stay `approssimata`; twenty names cannot be found and stay `non_trovata`. The point of Fontanella comes from OpenStreetMap. `021` puts the eight entries of Prato (618-625) in their place: they are the eight gates of the old walls described by Repetti. The coordinates are estimated on the nineteenth-century cadastre, to about 50-100 m, and four stay `approssimata`. `022` corrects 22 places in the Prato countryside: 16 were on the point of the city and six were misplaced (Solano e Capraia was at Capraia on the Arno). The points come from RETORE, set on the church or the hamlet in the CASTORE maps, and are checked against the city's map of the sixteenth-century parishes. Two stay `approssimata`: Gello, whose church no longer exists, and Monterubiolo, identified by inference as Montalbiolo. `023` repeats that check on every place not yet reviewed and corrects 238 of them: 120 had no point of their own and 118 were misplaced, 38 of which were marked `sicura` or `localita` (Marcignana was at San Gimignano, 23 km away). The names come from RETORE, with Repetti for the doubtful ones; 227 points were then read one by one on the nineteenth-century cadastral maps (CASTORE, Regione Toscana) and moved onto the church or the hamlet, because RETORE often gives the position of the label. 206 become `sicura`, 15 `localita` and 16 `approssimata`, and S. Bartolo a Castello stays `solo_piviere`, on the correct point of Dicomano. `024` corrects 27 places that `023` did not touch. Eight are the Florentine parishes "outside the walls", which were all on the point of the city: each goes just outside the gate of its parish, taken from the [Brown University gazetteer](https://cds.library.brown.edu/projects/florentine_gazetteer/toc.php) and read on CASTORE; they are `localita`, except S. Maria Novella, which has no gate of its own and is `approssimata`. The other 19 are in the San Miniato countryside and the piviere of Fabbrica: S. Bartolomeo alla Badia was 14 km away, at the Badia di Carigi, and goes to the Badia di Santa Gonda; Monteraggiana, identified by inference as Reggiana, is `approssimata`. S. Giovanni (777), S. Maria degli Scalzi (348) and S. Agnolo a Tubbiana (119) stay where they were: the first is the parish of the Baptistery, the other two were not found.

Coordinates are also corrected starting from accepted location reports (§ 6.5): the editors check them and import them with the same command.

Reviews are imported from the matching CSV corrected by hand (columns `id_registrazione`, `lat`, `lng`, `certezza`, optional `nome_moderno`, `fonte`, `note`):

```bash
npm run db:import-luoghi -w catasto-backend -- reviewed-matches.csv          # revisionato = 1, overwrites
npm run db:import-luoghi -w catasto-backend -- abbinamenti.csv --automatico  # leaves reviewed rows alone
npm run db:import-luoghi -w catasto-backend -- abbinamenti.csv --sql > migrations/00N_….sql
```

The import is transactional and rejects the whole file if a row is inconsistent (unknown certainty, coordinates out of range or missing for a certainty that needs them), naming the row. A later automatic migration (like `007`) never overwrites reviewed rows.

---

## 12. References and sources

- Herlihy, David, and Christiane Klapisch-Zuber. *Les Toscans et leurs familles. Une étude du catasto florentin de 1427*. Paris: Presses de la Fondation nationale des sciences politiques – Éditions de l'EHESS, 1978.
- Digitised data: ACRH, <https://journals.openedition.org/acrh/7458> (dump `init/Catasto.sql`; source cited in export metadata).
- Images: Archivio di Stato di Firenze, Portale Archivi Nazionali, IIIF service (manifests returned by `GET /api/catasto/manifest/:id`).

---

## 13. Change log

| Version | Date | Author | Description |
|---|---|---|---|
| 1.x | — | — | Earlier versions, no change log |
| 2.0 | 2026-10-29 | Pasquale Ruotolo | Rewritten according to CAT-DOC-00; English translation |
| 2.1 | 2026-11-01 | Pasquale Ruotolo | `app.ts` split from `server.ts`, Vercel Function, `static.ts` to serve the frontend, `STATIC_DIR` and `DB_CONNECTION_LIMIT` variables |
| 2.2 | 2026-11-01 | Pasquale Ruotolo | Several instances: `SHARED_STATE`, rate limiting and cache invalidation on MySQL, migration lock, `/health/live` and `/health/ready` |
| 2.3 | 2026-11-01 | Pasquale Ruotolo | Places for the map: `db:export-luoghi`, geographic data anomalies (§ 11.1), places from Repetti (§ 11.2) and matching (§ 11.3), `luoghi_geo` table and map API (§ 4.18, § 11.4) |
| 2.4 | 2026-11-01 | Pasquale Ruotolo | Location reports on map places: `localizzazione` type and `id_registrazione` field (§ 6.1, § 6.5), migration `008`, moderation and correction flow with `db:import-luoghi`, `id_registrazione` in the table view (§ 4.5), tests (§ 10) |
| 2.5 | 2026-12-23 | Antonio Orfitelli | Parishes and pivieri: RETORE and Wikidata place names, centre of the piviere from its parishes, `localita` certainty, `toponimi:punti` and `repetti:differenze` commands (§ 11.3), migrations `010` and `011` (§ 11.4) |
| 2.6 | 2026-12-23 | Antonio Orfitelli | Households moved back to the place of their original codes: Santo Spirito gonfaloni, podesteria of Lari and Crespina, Pisa's Cittadini salvatici (§ 11.1), migrations `012` and `013`, tests (§ 10); invalidation also clears the statistics and map caches (§ 4.15) |
| 2.7 | 2026-12-23 | Antonio Orfitelli | Special age codes (§ 8.1): migration `014`, notes in exports, typos in lookup labels, tests (§ 10) |
| 2.8 | 2026-12-23 | Antonio Orfitelli | Map: `firenze` block with households by gonfalone, and place `filtro` (§ 4.18) |
| 2.9 | 2026-12-23 | Antonio Orfitelli | Map: `pisa` block with households by quarter (§ 4.18) |
| 2.10 | 2026-12-23 | Pasquale Ruotolo | Position of San Miniato: migration `015` (§ 11.4), corrections to the Repetti points (§ 11.2), tests (§ 10.3) |
| 2.11 | 2026-12-24 | Antonio Orfitelli | Query time limit (`DB_QUERY_TIMEOUT`), at most 10 conditions on relatives, rate limits per IPv6 network, startup stopped with the example secrets (§ 9) |
| 2.12 | 2026-12-24 | Pasquale Ruotolo | Position of 127 places: migrations `016` and `017` (§ 11.4), corrections to the Repetti points (§ 11.2), tests (§ 10.3) |
| 2.13 | 2026-12-25 | Pasquale Ruotolo | Position of 92 places, Pisan countryside and last homonyms: migration `018` (§ 11.4), tests (§ 10.3) |
| 2.14 | 2026-12-25 | Pasquale Ruotolo | Position of 46 places in the countryside of Arezzo, Cortona and Castiglion Fiorentino: migration `019` (§ 11.4), corrections to the Repetti points (§ 11.2), tests (§ 10.3) |
| 2.15 | 2026-12-25 | Antonio Orfitelli | Position of 140 countryside places without a point or misplaced: migration `020` (§ 11.4), tests (§ 10.3) |
| 2.16 | 2026-12-25 | Antonio Orfitelli | Position of the eight gates of Prato: migration `021` (§ 11.4), tests (§ 10.3) |
| 2.17 | 2026-12-26 | Antonio Orfitelli | Position of 22 places in the Prato countryside: migration `022` (§ 11.4), tests (§ 10.3) |
| 2.18 | 2026-12-26 | Antonio Orfitelli | Map: `pistoia` block with households by quarter (§ 4.18) |
| 2.19 | 2026-12-26 | Antonio Orfitelli | The whole map rechecked, position of 238 places: migration `023` (§ 11.4), tests (§ 10.3) |
| 2.20 | 2026-12-26 | Antonio Orfitelli | Position of 27 places, gates of Florence and San Miniato: migration `024` (§ 11.4), tests (§ 10.3) |
| 2.21 | 2026-12-26 | Antonio Orfitelli | Map: `bocche` next to `fuochi` in every total (§ 4.18) |
| 2.22 | 2026-12-26 | Antonio Orfitelli | Brunellesco, name cut to 10 letters in three households: migration `025` (§ 8.2), test (§ 10.3) |
| 2.23 | 2026-12-26 | Antonio Orfitelli | Giovanni Antellini, transcribed as Rutellini in household 55915: migration `026` (§ 8.3), test (§ 10.3) |
| 2.24 | 2026-12-27 | Pasquale Ruotolo | Integration tests also on TiDB (§ 10.3); `SHARED_STATE=cache` (§ 4.3, § 4.15); relatives in source order, `N_Parenti`, in the household card and exports; original place codes taken from the households (§ 11.1) |
| 2.25 | 2026-12-27 | Pasquale Ruotolo | `MIGRATE_ON_START` (§ 9); household list paginated before the joins |
| 2.26 | 2026-12-27 | Pasquale Ruotolo | Personal access for the editors, `/admin` panel and `/api/admin` routes, `modifiche` log, migrations `027`–`030` (§ 6.4); removed `ADMIN_TOKEN`, `GET`/`PATCH /api/segnalazioni` and `POST /api/filters/cache/invalidate` |
| 2.27 | 2026-12-27 | Pasquale Ruotolo | FormSubmit notifications and moderation links removed, with their variables (§ 6.3, § 9); mandatory email, attached image and migration `031` (§ 6.1, § 6.3); every datum on the card can be reported; editors' corrections, `/api/admin/fuochi/:id` (§ 6.6); copies grouped in the list (§ 6.4); `/api/admin` outside `apiLimiter` (§ 4.3) |
| 2.28 | 2026-12-27 | Pasquale Ruotolo | List of changes, `GET /api/admin/modifiche` (§ 6.6) |
| 2.29 | 2026-12-27 | Pasquale Ruotolo | `base` and `admin` roles, management of editors (§ 6.4); visits, statistics, data quality and system status (§ 6.7); migrations `032`–`036`; `VISITATORI_STIMATI`, `COMMIT_SHA` (§ 9) |
| 2.30 | 2026-12-27 | Pasquale Ruotolo | Deletion of editors who never worked, `riattiva` command (§ 6.4) |
| 2.31 | 2026-12-27 | Pasquale Ruotolo | Manifest: Archive failures as `502` and `504` (§ 4.12) |
