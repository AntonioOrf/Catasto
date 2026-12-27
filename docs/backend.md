# Backend e API

🇮🇹 **Italiano** · 🇬🇧 [English](en/backend.md)

| Campo | Valore |
|---|---|
| Identificativo | `CAT-DOC-03` |
| Versione | 2.31 |
| Data | 2026-12-27 |
| Stato | Approvato |
| Classificazione | Pubblico |
| Responsabili | Antonio Orfitelli, Pasquale Ruotolo |
| Lingua | Italiano (testo di riferimento) |
| Traduzione | [Backend and API](en/backend.md) |
| Documenti collegati | [CAT-DOC-00 Standard documentale](standard-documentale.md) · [CAT-DOC-01 Installazione e deployment](guides.md) · [CAT-DOC-02 Architettura e modello dati](architettura.md) · [CAT-DOC-04 Frontend](frontend.md) · [CAT-DOC-05 Casi d'uso](casi-d-uso.md) · [CAT-DOC-06 Revisione del codice](revisione-codice.md) · [Readme del repository](../readme.md) |

---

## 1. Scopo e destinatari

Il documento è rivolto a sviluppatori, a chi integra le API del portale e agli amministratori che gestiscono la moderazione. Descrive il backend del portale del Catasto fiorentino del 1427/30: un'API REST in **TypeScript** su **Node.js 20 + Express 4**, con **MySQL 8** tramite `mysql2/promise` e validazione con **zod**. Il backend espone i dati del catasto (fuochi, parenti, località, mestieri), la ricerca avanzata a query composte, un proxy per i manifest IIIF dell'Archivio di Stato di Firenze e il sistema di segnalazioni con moderazione della redazione. Il modello dati è descritto in [Architettura e modello dati](architettura.md), l'installazione in [Installazione e deployment](guides.md), gli scenari d'uso in [Casi d'uso](casi-d-uso.md).

Contenuto:

2. [Struttura del codice](#2-struttura-del-codice)
3. [Pipeline di una richiesta](#3-pipeline-di-una-richiesta)
4. [Riferimento API](#4-riferimento-api)
5. [Ricerca avanzata: formato dell'AST](#5-ricerca-avanzata-formato-dellast)
6. [Segnalazioni e moderazione](#6-segnalazioni-e-moderazione)
7. [Traduzioni (`lang=en`)](#7-traduzioni-langen)
8. [Migrazioni](#8-migrazioni)
9. [Variabili d'ambiente](#9-variabili-dambiente)
10. [Script e test](#10-script-e-test)
11. [Limiti noti](#11-limiti-noti)

---

## 2. Struttura del codice

### 2.1 Backend

Pattern **route → controller → service → model**, con le regole di dominio condivise nel pacchetto `@catasto/shared`.

```
backend-catasto/
├── migrations/
│   ├── 001_segnalazioni.sql      # tabelle applicative (segnalazioni, fuoco_segnature)
│   ├── 002_traduzioni_lookup.sql # traduzioni delle etichette di lookup
│   ├── 003_traduzioni_lookup_seed.sql # traduzioni inglesi iniziali
│   ├── 004_traduzioni_lookup_dump.sql # traduzioni delle etichette reali del dump (da db:export-traduzioni)
│   ├── 005_stato_condiviso.sql   # rate limit e generazione delle cache con più istanze (SHARED_STATE=mysql)
│   ├── 006_luoghi_geo.sql        # coordinate dei luoghi per la mappa
│   ├── 007_luoghi_geo_automatici.sql # abbinamenti automatici con il Repetti (da db:import-luoghi --sql)
│   ├── 008_segnalazioni_luoghi.sql # segnalazioni sui luoghi: tipo `localizzazione`, colonna `id_registrazione`
│   ├── 009_archivio_nazionale.sql # volumi sul Portale Archivi Nazionali: id ICAR → scheda e manifest IIIF
│   ├── 010_luoghi_geo_localita.sql # certezza `localita`
│   ├── 011_luoghi_geo_popoli.sql # popoli e pivieri del contado fiorentino con i toponimi di RETORE e Wikidata
│   ├── 012_correzione_luoghi.sql # fuochi attribuiti al luogo sbagliato: Santo Spirito, Lari, Pisa (§ 11.1)
│   ├── 013_chiavi_santo_spirito.sql # chiave_nomi dei gonfaloni di Santo Spirito, dopo la 012
│   ├── 014_eta_codici_speciali.sql # codici della fonte che non sono età (79, 89) e refusi nelle etichette (§ 8.1)
│   ├── 015_posizione_san_miniato.sql # San Miniato e i luoghi che ne prendono la posizione (§ 11.4)
│   ├── 016_posizione_luoghi_sbagliati.sql # 55 luoghi messi nel punto sbagliato (§ 11.4)
│   ├── 017_omonimi_fuori_zona.sql # 72 luoghi scambiati con un omonimo lontano (§ 11.4)
│   ├── 018_posizione_contado_pisa.sql # 92 luoghi: contado di Pisa e ultimi omonimi (§ 11.4)
│   ├── 019_posizione_arezzo_cortona.sql # 46 luoghi: Arezzo, Cortona e Castiglion Fiorentino (§ 11.4)
│   ├── 020_posizione_luoghi_senza_punto.sql # 140 luoghi del contado senza punto o fuori posto (§ 11.4)
│   ├── 021_posizione_porte_prato.sql # le otto porte di Prato (§ 11.4)
│   ├── 022_posizione_contado_prato.sql # 22 luoghi del contado di Prato (§ 11.4)
│   ├── 023_posizione_tutto_il_contado.sql # 238 luoghi, tutta la mappa ricontrollata (§ 11.4)
│   ├── 024_posizione_firenze_san_miniato.sql # 27 luoghi, porte di Firenze e San Miniato (§ 11.4)
│   ├── 025_nomi_tagliati_brunellesco.sql # Brunellesco, tagliato a 10 lettere in tre fuochi (§ 8.2)
│   ├── 026_nome_giovanni_antellini.sql # Giovanni Antellini, trascritto Rutellini (§ 8.3)
│   ├── 027_redattori_modifiche.sql # accessi della redazione e registro delle modifiche (§ 6.4)
│   ├── 032–034                # ruolo e ultimo accesso dei redattori, operazioni sugli accessi nel registro (§ 6.4)
│   ├── 035–036                # contatori delle visite e visitatori stimati (§ 6.7)
│   ├── 028_segnalazioni_nota_interna.sql # nota della redazione
│   ├── 029_segnalazioni_decisa_at.sql # data della decisione
│   └── 030_segnalazioni_decisa_at_storico.sql # data delle decisioni già prese
└── src/
    ├── server.ts                  # bootstrap Express: helmet, CORS, rate limit, rotte, /health
    ├── config/db.ts               # pool mysql2 (connectionLimit 50, TLS opzionale)
    ├── config/shared-state.ts     # SHARED_STATE: stato in memoria o su MySQL
    ├── config/query-timeout.ts    # tempo massimo delle query e degli export (DB_QUERY_TIMEOUT)
    ├── config/segreti.ts          # blocca l'avvio con i segreti di esempio
    ├── routes/
    │   ├── catasto.routes.ts      # /api/catasto (+ limiter dedicato al manifest)
    │   ├── filter.routes.ts       # /api/filters
    │   ├── parenti.routes.ts      # /api/parenti/:id
    │   ├── mestieri.routes.ts     # /api/mestieri (API pubblica, non usata dal frontend)
    │   ├── segnalazione.routes.ts # /api/segnalazioni (invio pubblico)
    │   ├── admin.routes.ts        # /api/admin: accesso, moderazione, correzioni, cache (§ 6.4, § 6.6)
    │   └── mappa.routes.ts        # /api/mappa
    ├── controllers/
    │   ├── catasto.controller.ts  # fuochi, ricerca avanzata, manifest, parenti, mestieri
    │   ├── filter.controller.ts   # opzioni dei filtri
    │   ├── segnalazione.controller.ts
    │   ├── admin.controller.ts    # sessione, moderazione, cache
    │   └── mappa.controller.ts    # luoghi della mappa (ricerca semplice e avanzata)
    ├── services/
    │   ├── catasto.service.ts     # orchestrazione query + proxy/caching manifest IIIF
    │   ├── export.service.ts      # export CSV/XLSX in streaming, tetto di righe, metadati
    │   ├── stats.service.ts       # statistiche della ricerca (con cache breve)
    │   ├── mappa.service.ts       # aggregati per luogo + coordinate (con cache)
    │   ├── segnalazione.service.ts# creazione, anti-abuso, cambi di stato transazionali
    │   ├── correzione.service.ts  # correzioni della redazione su fuochi e parenti (§ 6.6)
    │   └── cache-sync.service.ts  # invalidazione delle cache propagata alle altre istanze
    ├── models/
    │   ├── fuoco.model.ts         # SELECT sui fuochi, join, segnatura della portata
    │   ├── common.model.ts        # lookup, filtri (cache con TTL), parenti, mestieri
    │   ├── traduzioni.model.ts    # lingua (`lang`), traduzioni delle etichette (con cache)
    │   ├── stats.model.ts         # aggregati SQL: somme, quantili con window function, distribuzioni
    │   ├── mappa.model.ts         # aggregati per id_registrazione, luoghi con coordinate
    │   ├── segnalazione.model.ts
    │   ├── redattore.model.ts     # accessi della redazione (hash dei token)
    │   └── modifiche.model.ts     # unica scrittura sul registro delle modifiche
    ├── middlewares/
    │   ├── redattore.middleware.ts # requireRedattore (cookie o Bearer), adminLimiter
    │   ├── async-handler.ts       # inoltra gli errori async all'error handler
    │   └── error.middleware.ts    # 404 + gestione errori (maschera i 5xx in produzione)
    ├── utils/
    │   ├── validation.ts          # paginazione, id numerici, liste di id, HttpError
    │   ├── rate-limit.ts          # createLimiter: opzioni comuni, store condiviso se SHARED_STATE=mysql
    │   ├── concorrenza.ts         # tetto ai lavori contemporanei (statistiche)
    │   ├── mysql-rate-limit-store.ts # store di express-rate-limit sulla tabella rate_limit_hits
    │   ├── csv.ts, traduzioni-csv.ts # CSV (export dei risultati, export/import delle traduzioni)
    │   ├── luoghi-csv.ts          # query e CSV dei luoghi per la mappa (db:export-luoghi)
    │   ├── repetti.ts             # estrazione dei luoghi dal Dizionario del Repetti
    │   ├── nomi-luoghi.ts         # nomi del catasto: chiave di confronto, dedicazione e località
    │   ├── toponimi.ts, dbf.ts    # toponimi georeferenziati (RETORE, Wikidata)
    │   ├── pivieri.ts             # centro di un piviere ricavato dai suoi popoli
    │   ├── abbina-luoghi.ts       # abbinamento fra luoghi del catasto, voci del Repetti e toponimi
    │   ├── differenze-luoghi.ts   # luoghi che cambiano fra due abbinamenti
    │   ├── export-columns.ts      # colonne e celle dei file esportati
    │   ├── export-writers.ts      # scrittura in streaming di CSV e XLSX
    │   ├── describe-filters.ts    # descrizione leggibile della ricerca semplice
    │   ├── query-builder.ts       # ricerca semplice (query string) → SQL parametrico
    │   ├── query-ast-builder.ts   # ricerca avanzata (AST) → SQL parametrico
    │   └── moderazione-token.ts   # token HMAC per i link Accetta/Respingi
    ├── views/moderazione.page.ts  # pagine HTML di conferma/esito della moderazione
    └── scripts/
        ├── migrate.ts             # runner delle migrazioni (con lock MySQL fra istanze)
        ├── redattore.ts           # accessi al pannello: aggiungi, elenco, revoca, ruolo
        ├── export-traduzioni.ts   # CSV dei valori di lookup senza traduzione
        ├── import-traduzioni.ts   # import del CSV compilato dalla redazione
        ├── export-luoghi.ts       # CSV dei luoghi (id_registrazione) con il numero di fuochi
        ├── repetti-luoghi.ts      # luoghi del Dizionario del Repetti (repetti:luoghi)
        ├── toponimi-punti.ts      # CSV dei toponimi georeferenziati (toponimi:punti)
        ├── repetti-abbina.ts      # abbinamento dei luoghi (repetti:abbina)
        └── repetti-differenze.ts  # confronto fra due abbinamenti (repetti:differenze)
```

### 2.2 Pacchetto condiviso

Il pacchetto **`packages/shared`** contiene ciò che frontend e backend devono vedere allo stesso modo:

| File | Contenuto |
|---|---|
| `fields.ts` | `FIELD_REGISTRY`: campi interrogabili, tipo, colonna SQL, operatori ammessi, join richiesti |
| `query-ast.ts` | Tipi `QueryGroup` / `QueryCondition` e limiti (`AST_MAX_DEPTH`, `AST_MAX_CONDITIONS`, …) |
| `index.ts` | Tipi delle risposte (`Fuoco`, `FilterOptions`, `CatastoStats`, …) |
| `labels.ts` | Etichette inglesi di campi e operatori, `describeQuery` (descrizione leggibile di una query, usata dall'anteprima e dagli export) |
| `segnalazioni.ts` | Tipi e stati delle segnalazioni, risposte di `/api/admin` (`TIPI_SEGNALAZIONE`; `TIPI_SEGNALAZIONE_FUOCO` per quelli della scheda del fuoco) |
| `redattori.ts` | Ruoli, elenco dei redattori e storia degli accessi |
| `statistiche.ts` | Elenco chiuso degli eventi contati, con il controllo sui valori; risposte di statistiche, qualità dei dati e sistema |
| `segnatura.ts` | Parser della segnatura della portata (`ASFi, Catasto 81, c. 245r`) |

---

## 3. Pipeline di una richiesta

```mermaid
flowchart LR
    C[Browser] -->|/api/...| H[helmet · CORS · compression<br/>express.json 64kb]
    H --> RL[apiLimiter<br/>300 req / 15 min / IP]
    RL --> R[Route]
    R --> V[Controller<br/>validazione zod]
    V --> S[Service]
    S --> M[Model]
    M -->|SQL parametrico| DB[(MySQL)]
    S -->|manifest IIIF| ICAR[Portale Archivi Nazionali]
    V -->|errore| E[errorHandler<br/>JSON error]
```

- **Nessun valore utente finisce nel testo SQL**: colonne, join e ordinamenti arrivano da whitelist (`FIELD_REGISTRY`, `buildOrderBy`); tutti i valori passano come placeholder `?`.
- Gli errori di validazione diventano `400 {"error": "..."}`; in produzione i 5xx rispondono `"Internal Server Error"` senza stack.

---

## 4. Riferimento API

### 4.1 Base URL e provenienza dei dati

Base URL: stessa origine del sito (`/api`, servito dallo stesso processo) oppure `http://localhost:3005` in sviluppo.

Le risposte mescolano i tre livelli di provenienza dello [standard documentale](standard-documentale.md#56-provenienza-e-integrità-del-dato--provenance-and-data-integrity):

| Livello | Nelle risposte |
|---|---|
| **Dato della fonte** | Fuochi, parenti e etichette di lookup letti dal dump (ricerca Herlihy–Klapisch-Zuber, digitalizzata da ACRH); volume e carta del campione (`volume`, `foglio`) |
| **Dato contribuito** | `segnatura_portata`: proposta con una segnalazione e pubblicata solo dopo l'accettazione della redazione (tabella `fuoco_segnature`) |
| **Dato derivato** | Statistiche (`/stats`), traduzioni inglesi delle etichette (`lang=en`), ordinamenti, descrizioni leggibili delle query, codici d'archivio IIIF associati ai volumi |

I valori economici (fortune, credito, credito ai Monti, imponibile, deduzioni) sono in **fiorini** (fl.), come nei dati di origine, e non sono né convertiti né arrotondati. Un valore assente nella fonte resta assente (`null`, cella vuota nell'export), mai `0`.

> Il parametro e il campo **`serie`** indicano sempre la **serie territoriale** (città, contado, distretto) del fuoco, non una serie archivistica.

### 4.2 Riepilogo degli endpoint

| Metodo | Percorso | Accesso | Descrizione |
|---|---|---|---|
| GET | `/health`, `/health/ready` | pubblico | Stato del servizio e del database (prontezza) |
| GET | `/health/live` | pubblico | Il processo risponde, senza interrogare il database (vitalità) |
| GET | `/api/catasto` | pubblico | Ricerca semplice, vista tabella (paginata) |
| GET | `/api/catasto/fuochi?ids=` | pubblico | Fino a 50 fuochi per id, per la selezione e il confronto |
| GET | `/api/catasto/suggest?q=` | pubblico (600/15 min) | Fino a 8 fuochi per «Trova e aggiungi» del Banco di lavoro |
| GET | `/api/catasto/sidebar` | pubblico | Ricerca semplice, indice leggero per la sidebar |
| POST | `/api/catasto/query` | pubblico | Ricerca avanzata con AST |
| GET | `/api/catasto/stats` | pubblico, 150 req/15 min | Statistiche sulla ricerca semplice |
| POST | `/api/catasto/query/stats` | pubblico, 150 req/15 min | Statistiche sulla ricerca avanzata |
| GET | `/api/catasto/export` | pubblico, 20 req/15 min | Export CSV/XLSX della ricerca semplice, tutte le pagine |
| POST | `/api/catasto/query/export` | pubblico, 20 req/15 min | Export CSV/XLSX della ricerca avanzata |
| GET | `/api/catasto/manifest/:id` | pubblico, 30 req/15 min | Pagine del volume digitalizzato (IIIF) |
| GET | `/api/catasto/scheda/:id` | pubblico, 30 req/15 min | Rinvio (302) alla scheda del volume sul Portale Archivi Nazionali |
| GET | `/api/filters` | pubblico | Opzioni per i filtri |
| GET | `/api/parenti/:id` | pubblico | Membri del fuoco |
| GET | `/api/mestieri` | pubblico (API) | Elenco grezzo dei mestieri, per chi usa l'API |
| GET | `/api/mappa/luoghi` | pubblico, 150 req/15 min | Luoghi della mappa con gli aggregati della ricerca semplice |
| POST | `/api/mappa/query` | pubblico, 150 req/15 min | Luoghi della mappa sulla ricerca avanzata |
| POST | `/api/segnalazioni` | pubblico, 5 req/ora | Invia una segnalazione |
| — | `/api/admin/*` | redazione | Accesso, moderazione, statistiche; redattori, sistema e cache solo per gli admin (§ 6.4, § 6.7) |
| `POST` | `/api/visite` | pubblica | Contatori delle visite, sempre `204` (§ 6.7) |

Tutti gli endpoint di lettura accettano `?lang=en` (anche `POST /api/catasto/query`, nella query string): vedi [Traduzioni](#7-traduzioni-langen).

### 4.3 Limiti di frequenza

| Limiter | Ambito | Soglia |
|---|---|---|
| `apiLimiter` | tutto `/api` tranne `/api/admin`, che il pannello aperto rilegge ogni 10 secondi, e `/api/visite` | 300 richieste / 15 min / IP |
| manifest | `/api/catasto/manifest/:id` | 30 richieste / 15 min / IP |
| `statsLimiter` | `GET /api/catasto/stats`, `POST /api/catasto/query/stats` | 150 richieste / 15 min / IP |
| `mappaLimiter` | `GET /api/mappa/luoghi`, `POST /api/mappa/query` | 150 richieste / 15 min / IP |
| `exportLimiter` | `GET /api/catasto/export`, `POST /api/catasto/query/export` | 20 richieste / 15 min / IP |
| `segnalazioneLimiter` | `POST /api/segnalazioni` | 5 / ora / IP, più 10 / ora per hash IP salvato nel DB |
| `adminLimiter` | `/api/admin` | 100 richieste **fallite** / 15 min / IP |
| `visite` | `POST /api/visite` | 200 invii / 15 min / IP; oltre, risponde `204` e non conta |

Tutti i limiter sono creati da `createLimiter` (`src/utils/rate-limit.ts`). Con `SHARED_STATE` vuota o `cache` i contatori sono in memoria: valgono per processo e si azzerano al riavvio. Con `SHARED_STATE=mysql` stanno nella tabella `rate_limit_hits` (migrazione 005) e valgono per tutte le istanze del backend, con l'orario calcolato dal database; se il database non risponde la richiesta passa senza conteggio. Dietro un proxy impostare `TRUST_PROXY` (vedi [variabili](#9-variabili-dambiente)), altrimenti tutte le richieste risultano dallo stesso IP.

### 4.4 Paginazione e ordinamento

Valida per `/api/catasto`, `/api/catasto/sidebar` e `POST /api/catasto/query`. I valori non validi non danno errore: si usa il default.

| Parametro | Valori | Default |
|---|---|---|
| `page` | intero 1–100000 | `1` |
| `limit` | intero 1–2000 | `50` (`1000` su `GET /sidebar`) |
| `sort_by` | `fortune`, `credito`, `creditoM`, `imponibile`, `deduzioni`, `localita`; qualunque altro valore ordina per nome. A parità di valore decide l'id del fuoco, quindi le pagine non si sovrappongono | nome |
| `order` | `ASC` / `DESC` | `ASC` |

### 4.5 Ricerca semplice: `GET /api/catasto`

Tutti i filtri sono parametri di query **scalari** (`?x[]=` → 400), lunghi al massimo 200 caratteri. Le chiavi sconosciute vengono ignorate.

| Parametro | Semantica |
|---|---|
| `q_persona` | Parole del nome, in qualunque ordine; `di` viene ignorato. `?q_persona=nuto di nardo` → `Nome_Fuoco LIKE %nuto% AND LIKE %nardo%` |
| `q_localita` | Testo cercato in quartiere, popolo, piviere o serie territoriale |
| `volume` | Volume esatto del campione (`81`) |
| `mestiere`, `bestiame`, `immigrazione`, `rapporto`, `casa` | Id numerico della voce di lookup |
| `fortune_min` / `fortune_max` (e `credito_*`, `creditoM_*`, `imponibile_*`, `deduzioni_*`) | Intervalli in fiorini (`>=` / `<=`) |
| `serie`, `quartiere`, `piviere`, `popolo` | Lista di id separati da virgola (max 100): `?quartiere=3,7`. `serie` è la serie territoriale |
| `particolarita_parente` | Il fuoco ha almeno un parente con quella particolarità |
| `ids` | Fuochi scelti a mano: lista di id separati da virgola, al massimo `SELECTION_MAX_FUOCHI` (500). Serve all'export della selezione e alle raccolte del Banco di lavoro |

Esempio (valori illustrativi):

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

- `id_registrazione` è il luogo del fuoco, lo stesso identificativo dei luoghi della mappa (§ 4.18). Compare nella vista tabella (`GET /api/catasto`, `POST /api/catasto/query`) e il frontend lo usa per il link «Luogo sulla mappa». Le colonne dell'export non cambiano: sono un elenco esplicito in `src/utils/export-columns.ts`.
- `volume` e `foglio` sono l'unità (volume) e la componente (carta) del **campione** in cui è registrato il fuoco (dato della fonte).
- `codice_archivio` identifica il volume digitalizzato del **campione** (da `t_archivio_volumi`): se presente, il visore delle carte può aprire la carta.
- `segnatura_portata` è la segnatura della **portata** pubblicata dalla redazione (da `fuoco_segnature`, dato contribuito); `codice_archivio_portata` è il volume corrispondente, se digitalizzato. La segnatura è restituita come è stata registrata: la forma di citazione normalizzata è `ASFi, Catasto, <volume>, c. <n><r|v>` (vedi lo [standard documentale](standard-documentale.md#53-segnature--shelfmarks)).

### 4.6 Indice per la sidebar: `GET /api/catasto/sidebar`

Stessi filtri. Risposta **senza wrapper**, pensata per un elenco lungo e leggero:

```json
[{ "id": 1234, "nome": "NUTO NARDO", "mestiere": "Lanaiolo" }]
```

### 4.7 Ricerca avanzata: `POST /api/catasto/query`

```json
{
  "ast": { "kind": "group", "op": "AND", "children": [ … ] },
  "view": "table",
  "page": 1, "limit": 50, "sort_by": "fortune", "order": "DESC"
}
```

`view` è `"table"` (risposta come `GET /api/catasto`), `"banco"` (come `"table"`, più `bocche` ed `eta_media` per ogni fuoco) o `"sidebar"` (risposta come `GET /sidebar`). Anche `GET /api/catasto` accetta `view=banco`: le bocche (parenti registrati, 0 se nessuno) e l'età media arrivano da una sola query raggruppata sui parenti dei fuochi della pagina. Un AST non valido → `400 {"error":"Query non valida: …"}`. Il formato è descritto [più sotto](#5-ricerca-avanzata-formato-dellast).

### 4.8 Fuochi per id: `GET /api/catasto/fuochi?ids=12,345,678`

Carica in una sola richiesta i fuochi della selezione (barra della selezione, vista di confronto), presi anche da pagine o ricerche diverse. `ids` è una lista di id numerici separati da virgola, al massimo `FUOCHI_BY_IDS_MAX` (50, in `@catasto/shared`; il client divide una selezione più grande in blocchi); i duplicati contano una volta. Qualunque altra forma (vuoto, non numerico, array, troppi id) → `400`.

Risposta: array di fuochi con gli stessi campi di `GET /api/catasto`, **nell'ordine degli id richiesti**; gli id inesistenti mancano senza errore (il client li confronta con quelli chiesti). Accetta `lang`.

### 4.9 Trova e aggiungi: `GET /api/catasto/suggest?q=…`

La casella «Trova e aggiungi» del Banco di lavoro: risponde mentre si scrive, separata dalla ricerca completa (non tocca la query del Banco). `q` si legge in tre modi (`utils/suggest-query.ts`):

- `#10342` o `10342`: il **numero del fuoco**;
- `vol. 79 c. 12` (anche `vol 79, c 12r`, `volume 79 carta 12v`, o solo `vol. 79`): la **carta del campione**; il volume si confronta come numero e una carta senza `r`/`v` trova recto e verso;
- altrimenti **parole**: ognuna deve comparire (LIKE, con escape) in capofamiglia, mestiere, popolo, quartiere o piviere; il «di» si scarta come nella ricerca per persona, le iniziali isolate («s.») contano solo se non c'è altro, al massimo 6 parole. Si cerca nei testi del dump, in italiano.

Risposta: `{ "data": [{ "id", "nome", "mestiere", "quartiere", "popolo", "imponibile", "volume", "foglio" }], "total": 23, "mode": "testo" }`, al massimo `SUGGEST_LIMIT` (8) fuochi in ordine di nome; `total` conta tutti quelli che corrispondono, `mode` è `id`, `carta` o `testo`. Il mestiere arriva tradotto con `lang`. `q` vuoto → nessun risultato; troppo lungo (oltre 200) o non testuale → `400`. Ha un limite proprio (600 richieste ogni 15 minuti) per non consumare quello della tabella.

### 4.10 Statistiche della ricerca: `GET /api/catasto/stats`

Aggregati (dati derivati) sugli **stessi fuochi della tabella**: accetta gli stessi filtri di `GET /api/catasto` (paginazione e ordinamento sono ignorati) e `lang`. `POST /api/catasto/query/stats` fa lo stesso con `{ "ast": … }` nel body. Il compilatore delle condizioni è lo stesso della ricerca, quindi `fuochi` coincide sempre con `pagination.total` della tabella.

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

- **Valori assenti**: per ogni misura economica `assenti` conta i fuochi senza valore; somma, media, minimo, massimo e quantili usano solo i presenti (coerente con R-13: assente non è 0). Senza valori presenti le misure sono `null`. Tutte le misure economiche sono in fiorini.
- **Mediana e quartili**: definizione "tipo 7" (interpolazione lineare, come R, numpy ed Excel `QUARTILE.INC`), calcolati in MySQL 8 con `ROW_NUMBER()` e `COUNT(*) OVER ()`: per ogni misura il DB restituisce al più sei righe, mai l'intera colonna.
- **Distribuzioni**: `mestieri` riporta le prime 10 voci, le altre sommate in `altro`; `quartieri` e `serie` (serie territoriali) uniscono le partizioni omonime come i filtri; `assenti` = etichetta non indicata.
- **Composizione**: `membri` = numero di fuochi per numero di parenti registrati (0 compreso); `eta` = parenti per fascia di 5 anni (`da`; 90 = 90 e oltre) e sesso, con le età assenti a parte (0 = meno di un anno, codici della fonte al § 8.1); `statoCivile` = parenti per stato civile.
- **Fasce dell'imponibile**: fuochi per fascia (`da` = estremo inferiore, fasce `IMPONIBILE_BANDS` di `@catasto/shared`: 0, 1–50, 51–200, 201–500, 501–1.000, oltre, in fiorini), sempre tutte anche se vuote, con gli imponibili assenti a parte. Servono al grafico del Banco di lavoro.
- **Lingua**: con `lang=en` sono tradotte le etichette di mestieri, sesso e stato civile (luoghi esclusi, come nel resto dell'API).
- **Cache**: 60 secondi, chiave = SQL compilato + parametri + lingua (due ricerche equivalenti condividono il risultato), al massimo 200 voci; richieste contemporanee per la stessa chiave condividono il calcolo. Sull'intero dataset (61.000 fuochi, 270.000 parenti, MySQL 8 locale) una richiesta a freddo richiede circa un secondo.

### 4.11 Export della ricerca: `GET /api/catasto/export`

Restituisce **tutte** le righe della ricerca come file, nello stesso ordine della tabella. Accetta gli stessi filtri e lo stesso ordinamento di `GET /api/catasto` (la paginazione è ignorata), più:

| Parametro | Valori | Default | Effetto |
|---|---|---|---|
| `format` | `csv`, `xlsx` | `csv` | Formato del file |
| `parenti` | `true`/`false` (`1`/`0`) | `false` | CSV: restituisce il **file dei parenti** al posto di quello dei fuochi. XLSX: aggiunge il foglio "Parenti" |
| `sep` | `comma`, `semicolon` (o `,`/`;`) | `comma` | Separatore del CSV. Il punto e virgola serve a Excel in italiano |
| `lang` | `it`, `en` | `it` | Lingua di intestazioni, metadati ed etichette di lookup |

`POST /api/catasto/query/export` fa lo stesso con l'AST della ricerca avanzata; le opzioni stanno nel body accanto ad `ast`, `sort_by` e `order` (`lang` resta nella query string):

```json
{ "ast": { "kind": "group", "op": "AND", "children": [ … ] }, "sort_by": "fortune", "order": "DESC", "format": "xlsx", "parenti": true }
```

**Contenuto.**

- **Fuochi**: una riga per fuoco con id, nome, mestiere, rapporto di lavoro, bestiame, immigrazione, casa, particolarità, serie (territoriale), quartiere, piviere, popolo, fortune, credito, credito ai monti, imponibile, deduzioni (in fiorini), volume, carta, segnatura della portata e codice d'archivio del volume (IIIF).
- **Parenti** (formato lungo): id e nome del fuoco, parentela, sesso, età, stato civile, particolarità; una riga per parente. Le età restano numeri; una riga dei metadati spiega i codici 0, 81, 91 e 99 (§ 8.1).
- I valori assenti sono **celle vuote**, mai `0`; gli zeri restano zeri. I numeri sono numeri (anche nell'XLSX), le etichette di lookup sono tradotte con `lang=en`.
- **Metadati**: fonte (Klapisch-Zuber / ACRH), data dell'export, descrizione leggibile della query (la stessa dell'anteprima della ricerca avanzata), ordinamento, numero di fuochi. Nel CSV sono righe iniziali che cominciano con `#` (R: `comment.char = "#"`, pandas: `comment="#"`); nell'XLSX stanno nel foglio "Info".
- **CSV**: UTF-8 **con BOM** (Excel riconosce gli accenti), RFC 4180, righe terminate da CRLF.
- Nome del file in `Content-Disposition`: `catasto1427-fuochi-AAAA-MM-GG.csv`, `catasto1427-parenti-AAAA-MM-GG.csv` o `catasto1427-AAAA-MM-GG.xlsx` (data dell'export, ISO 8601). L'header `X-Export-Total` riporta il numero di fuochi.

**Streaming.** Le righe vengono lette dal DB e scritte man mano (stream di mysql2 con backpressure, `exceljs` in streaming per l'XLSX): l'export completo non viene mai tenuto in memoria. Lo stream di una query viene sempre letto fino in fondo, anche se il client chiude a metà, perché una connessione in pausa non tornerebbe più al pool.

**Limiti.** Prima di scrivere qualunque byte il backend conta i fuochi: oltre `EXPORT_MAX_ROWS` (default 100.000, più dell'intero dataset) risponde `400 {"error":"La ricerca restituisce N fuochi: l'export è limitato a M. Restringi i filtri e riprova."}`, mai un file troncato. Filtri, AST o opzioni non validi sono anch'essi `400`. Un errore del DB a export già iniziato chiude la connessione: il client vede un download fallito.

Esempio (dominio fittizio):

```bash
curl -o fuochi.csv "https://catasto.example.org/api/catasto/export?quartiere=1,2&sort_by=fortune&order=DESC&sep=semicolon"
```

### 4.12 Manifest IIIF: `GET /api/catasto/manifest/:id`

Proxy verso il manifest IIIF (Presentation 3) del volume sul Portale Archivi Nazionali (Archivio di Stato di Firenze, fondo "Catasto del 1427 - Archivio Digitale"). `:id` è l'id ICAR conservato in `codice_archivio`; la tabella `archivio_nazionale_volumi` (migrazione 009) lo traduce nell'indirizzo del manifest su `public-api.prod.os01.ocp.cineca.it` (il vecchio Archivio digitale ICAR, `archiviodigitale-icar.cultura.gov.it`, non è più in linea). Restituisce solo ciò che serve al visore delle carte:

```json
[
  { "label": "Cat_68_0130_registro_c_0103", "image": "https://…/full/max/0/default.jpg" },
  { "label": "Cat_68_0131_registro_c_0104", "image": "https://…/full/max/0/default.jpg" }
]
```

- Solo immagini `https`; `label` (la carta, recto/verso, come la indica il manifest) troncato a 200 caratteri.
- Cache in memoria di 24 h (max 500 volumi) e `Cache-Control: public, max-age=86400`; le richieste contemporanee per lo stesso volume sono unite in una sola chiamata.
- Errori: `400` id non numerico · `404` volume non trovato o non digitalizzato · `502` Archivio non raggiungibile, risposta non valida o manifest oltre 10 MB · `504` Archivio oltre il tempo massimo. In produzione 502 e 504 hanno un messaggio generico: il visore li riconosce dallo stato e dice che non risponde il sito dell'Archivio.
- Se il portale cambia gli identificativi basta aggiornare le righe di `archivio_nazionale_volumi` e chiamare `POST /api/admin/cache` (§4.15), che svuota anche la cache dei manifest.

`GET /api/catasto/scheda/:id` usa la stessa tabella e risponde `302` verso la scheda del volume (`https://archivinazionali.cultura.gov.it/it/unita-archivistica/-/ua/view/{id}`), o verso la home del portale se il volume non è mappato: è il link "sito originale" del visore.

### 4.13 Opzioni dei filtri: `GET /api/filters`

Opzioni per i menu dei filtri. Parametri opzionali `serie` (serie territoriale), `quartiere`, `piviere` (liste di id) restringono i livelli geografici inferiori.

```json
{
  "mestieri":   [{ "id": 12, "label": "Lanaiolo" }],
  "quartieri":  [{ "id": "3,7", "label": "San Giovanni" }],
  "bestiame": [], "rapporto": [], "immigrazione": [], "serie": [],
  "pivieri": [], "popoli": [], "particolaritaParente": [], "casa": []
}
```

Per le partizioni geografiche le voci omonime che differiscono solo per il numero romano (`San Giovanni (I)`, `San Giovanni (II)`) sono **unite**: l'`id` è la lista `"3,7"`, da passare così com'è alla ricerca semplice. Le opzioni statiche restano in cache per tutta la vita del processo.

### 4.14 Membri del fuoco: `GET /api/parenti/:id`

Esempio (valori illustrativi):

```json
[
  { "n": 1, "eta": 40, "parentela_desc": "Capofamiglia", "sesso": "M", "stato_civile": "Coniugato", "particolarita": null },
  { "n": 2, "eta": 32, "parentela_desc": "Moglie",       "sesso": "F", "stato_civile": "Coniugata", "particolarita": null }
]
```

Un fuoco inesistente restituisce `[]`.

### 4.15 Invalidazione della cache: `POST /api/admin/cache`

Rotta della redazione, con il token personale (§ 6.4). Svuota le cache delle opzioni dei filtri, delle traduzioni, dei manifest IIIF, delle statistiche e della mappa: la richiesta successiva le rilegge dal DB. Serve dopo un reimport del dump o un import di traduzioni, per non aspettare la scadenza (`FILTERS_CACHE_TTL`, di default un'ora) né riavviare il backend.

Con `SHARED_STATE=cache` o `mysql` la richiesta arriva a una sola istanza, che incrementa la generazione in `cache_generazioni`; le altre la rileggono al più ogni 30 secondi, alla prima richiesta `/api`, e svuotano le proprie cache se è cambiata (`src/services/cache-sync.service.ts`). Il controllo è legato alle richieste e non a un timer, quindi funziona anche su Vercel.

```bash
curl -X POST -H "Authorization: Bearer $TOKEN" https://catasto.example.org/api/admin/cache
# {"ok":true}
```

### 4.16 Mestieri: `GET /api/mestieri`

Righe grezze della tabella `mestieri`, ordinate per nome (per etichetta tradotta con `lang=en`). Il frontend non la usa (prende i mestieri da `/api/filters`): resta come **API pubblica** per chi estrae i dati, con la stessa forma delle colonne del dump. Va considerata stabile: cambiarla rompe i client esterni.

### 4.17 Stato del servizio: `GET /health`, `/health/ready`, `/health/live`

| Rotta | Risposta | Uso |
|---|---|---|
| `/health`, `/health/ready` | `200 {"status":"ok","db":"up"}` oppure `503 {"status":"error","db":"down"}` | Prontezza: l'istanza può servire richieste. `HEALTHCHECK` del Dockerfile, `readinessProbe` di Kubernetes, monitoraggio |
| `/health/live` | sempre `200 {"status":"ok"}` | Vitalità: il processo risponde. `livenessProbe` e `startupProbe` di Kubernetes. Non interroga il database, così un database irraggiungibile non fa riavviare in ciclo tutte le istanze |

Nessuna delle tre è soggetta al rate limit.

### 4.18 Mappa dei luoghi: `GET /api/mappa/luoghi`

Un punto per luogo (`id_registrazione`) con gli aggregati dei fuochi della ricerca: accetta gli stessi filtri della ricerca semplice (`GET /api/mappa/luoghi?mestiere=3`); `POST /api/mappa/query` con `{ "ast": … }` fa lo stesso sull'AST della ricerca avanzata. Paginazione e ordinamento sono ignorati. Le coordinate vengono dalla tabella `luoghi_geo` (migrazioni `006`–`007`, § 11.4).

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

- `bocche`: membri registrati nei fuochi, capofamiglia compreso (righe di `parenti`); un fuoco senza membri ne aggiunge zero. È un conteggio della fonte, non una stima della popolazione. Accompagna `fuochi` in ogni totale (`bocche_per_serie`, `bocche_fuori_mura`, `bocche_senza_quartiere`); i valori degli esempi sono inventati.
- `quota_mestiere`: fuochi con mestiere diverso da «non specificato»; `quota_migrazione`: fuochi con un codice di immigrazione diverso da «Non specificato» (provenienza o residenza altrove); `ampiezza_media`: membri registrati per fuoco, compresi i fuochi senza membri.
- I luoghi senza coordinate (`non_trovata`, o assenti da `luoghi_geo`) non compaiono in `luoghi` ma sono contati in `non_localizzati`.
- Senza la tabella `luoghi_geo` la risposta ha `disponibile: false` e nessun luogo, invece di un errore.
- Cache: coordinate 10 minuti, aggregati per ricerca 60 secondi. Limite: 150 richieste / 15 min / IP, come le statistiche.

Con la città di Firenze la risposta ha anche `firenze`, i fuochi per gonfalone sommati sulle tre serie (1, 2 e 7):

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

(gli indicatori dell'esempio sono inventati)

- `id` è `id_piviere`: nel dump il gonfalone sta lì, uguale nelle tre serie. `per_serie` segue l'ordine 1427, 1428-29, 1429-30. Sono elencati solo i gonfaloni con almeno un fuoco nella ricerca.
- Le medie sono pesate sui fuochi delle tre serie; `imponibile_medio` solo su quelli che hanno l'imponibile.
- I fuochi di `firenze` sono compresi in `non_localizzati`: la città non ha un punto in `luoghi`, nemmeno se un suo luogo ha coordinate in `luoghi_geo`.
- `firenze` manca se il luogo 1754 (Scala nel 1427) non c'è, cioè se la migrazione `012` non è applicata: i numeri di Santo Spirito sarebbero sbagliati (§ 11.1).
- `filtro`, in ogni luogo, sono i parametri di ricerca (`serie`, `quartiere`, `piviere`, `popolo`) che ne danno esattamente i fuochi (nell'esempio gli id sono inventati). Manca se nessuna combinazione isola il luogo: «Città di Pisa», senza popolo, prenderebbe anche le cappelle della città.

Per la città di Pisa (serie 18) c'è `pisa`, i fuochi per quartiere:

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

- `id` è `id_quartiere`. I quartieri sommano solo le cappelle dentro le mura, con medie pesate come per Firenze; `fuori_mura` sono i fuochi delle sei cappelle di `CAPPELLE_FUORI_MURA_PISA`, `senza_quartiere` i «Cittadini salvatici» e «Città di Pisa». Le tre parti sommano a `fuochi`.
- Le singole cappelle restano in `luoghi`, con il loro `filtro`: i fuochi di `pisa` non sono in `non_localizzati`.
- `pisa` manca quando manca `firenze`: anche le cappelle di Fuori Porta e i Cittadini salvatici sono corretti dalla `012`.
- `pistoia` ha la stessa forma per la città di Pistoia (serie 20): i quartieri sono le quattro porte, `fuori_mura` e `senza_quartiere` sono zero. La `012` non la riguarda, quindi non dipende da `firenze`.

---

## 5. Ricerca avanzata: formato dell'AST

### 5.1 Struttura e limiti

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
      field: string      // chiave di FIELD_REGISTRY
      operator: string
      value?: string | number | (string|number)[]
    }
    QueryGroup o-- QueryGroup
    QueryGroup o-- QueryCondition
```

**Limiti** (superati → 400, mai troncamento): profondità 5, 50 condizioni totali di cui al massimo 10 sui parenti, 100 valori per `in`/`not_in`, 200 caratteri per valore testuale.

### 5.2 Campi

| Chiave | Etichetta | Tipo | Note |
|---|---|---|---|
| `nome` | Nome fuoco | text | |
| `volume` | Volume | text | volume del campione |
| `foglio` | Foglio (carta) | text | carta del campione |
| `fortune`, `credito`, `credito_m`, `imponibile`, `deduzioni` | Dati economici | number | fiorini |
| `mestiere`, `bestiame`, `immigrazione`, `rapporto`, `casa` | Attributi | enum | id di lookup |
| `serie`, `quartiere`, `piviere`, `popolo` | Geografia | enum | join su `t_struttura_catastale`; `serie` = serie territoriale |
| `particolarita_parente` | Particolarità parente | enum | `EXISTS` sui parenti |
| `eta_parente` | Età parente | number | `EXISTS`: "almeno un parente con…"; 0 = meno di un anno (§ 8.1) |
| `segnatura_portata` | Segnatura della portata | text | dato redazionale (dato contribuito) |

### 5.3 Operatori

| Tipo | Operatori |
|---|---|
| text | `contains`, `not_contains`, `starts_with`, `eq`, `neq`, `is_empty`, `is_not_empty` |
| number | `eq`, `neq`, `gt`, `gte`, `lt`, `lte`, `between` (`[min, max]`), `is_empty`, `is_not_empty` |
| enum | `eq`, `neq`, `in`, `not_in`, `is_empty`, `is_not_empty` |

Regole di traduzione in SQL:

- `neq`, `not_contains`, `not_in` includono anche i valori `NULL` (“diverso da X” comprende “non indicato”).
- Sui campi dei parenti le forme negative diventano `NOT EXISTS`: `eta_parente neq 0` = "nessun parente di età 0".
- `not: true` su un gruppo produce `( … ) IS NOT TRUE`, quindi comprende anche i fuochi con il campo non indicato; un gruppo vuoto vale `1=1`.
- Per `serie`, `quartiere`, `piviere` e `popolo` il valore può essere la lista di id restituita da `/api/filters` (`"3,7"`): `eq` diventa `IN (3, 7)`, `neq` `NOT IN`, e le liste dentro `in` / `not_in` vengono espanse.
- Un AST oltre i 5 livelli viene rifiutato con `400` prima della validazione completa, anche se annidato migliaia di volte.

### 5.4 Esempio

"Fuochi con nome che contiene *Nardo*, con fortune fra 100 e 500 fiorini **oppure** mestiere 12/15, e almeno un parente oltre i 60 anni" (valori illustrativi):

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

SQL generato (semplificato):

```sql
WHERE ( f.Nome_Fuoco LIKE ? ESCAPE '!'
        AND ( f.Fortune_Fuoco BETWEEN ? AND ? OR f.Mestiere_Fuoco IN (?, ?) )
        AND EXISTS (SELECT 1 FROM parenti p_sub
                    WHERE p_sub.ID_FUOCO = f.ID_Fuochi AND p_sub.Eta > ?) )
-- parametri: ['%nardo%', 100, 500, 12, 15, 60]
```

---

## 6. Segnalazioni e moderazione

Le segnalazioni sono il canale dei **dati contribuiti**: una proposta dell'utente diventa visibile solo dopo la decisione della redazione.

### 6.1 Invio: `POST /api/segnalazioni`

| Campo | Regole |
|---|---|
| `id_fuoco` | intero > 0 o `null` (obbligatorio per `segnatura`, vietato per `localizzazione`); se presente deve esistere |
| `id_registrazione` | intero > 0 o `null`: il luogo della mappa. Obbligatorio per `localizzazione`, vietato per gli altri tipi; il luogo deve esistere (altrimenti `400`) |
| `tipo` | `dato_errato` · `segnatura` · `altro` · `localizzazione` |
| `campo` | codice di un dato della scheda (obbligatorio per `dato_errato`, vietato per `localizzazione`): una chiave del registry, `particolarita_fuoco`, `componenti` (un membro manca o è di troppo), oppure `parente.<n>.<dato>` con `n` = `N_Parenti` e dato fra `parentela`, `sesso`, `eta`, `stato_civile`, `particolarita`. L'elenco è in `packages/shared/src/campi.ts` |
| `valore_attuale`, `valore_proposto` | max 500 caratteri (`valore_proposto` obbligatorio per `segnatura`); per `localizzazione` il `valore_attuale` inviato dal client è ignorato (§ 6.5) |
| `note` | max 2000 caratteri (per `altro` e `localizzazione` serve `valore_proposto` o `note`) |
| `email` | email valida, obbligatoria |
| `immagine` | facoltativa: JPEG in base64, max 400 kB decodificati (§ 6.3) |
| `website` | honeypot: se compilato la richiesta viene scartata in silenzio |

Risposta: `201 {"id": 57, "stato": "nuova", "immagine_scartata": false}`. L'IP non viene salvato in chiaro ma come hash con `SEGNALAZIONI_SALT`; di un IPv6 conta la rete `/56`, come nei rate limit. Senza `SEGNALAZIONI_SALT` in produzione l'hash non si calcola: la segnalazione si salva lo stesso, resta solo il limite di 5 all'ora in memoria e nei log compare un errore.

Le regole sono nello schema zod di `segnalazione.controller.ts`. Per i tipi `dato_errato` e `altro` anche `id_registrazione` è vietato: il luogo si indica solo con `localizzazione`.

### 6.2 Ciclo di vita

```mermaid
stateDiagram-v2
    [*] --> nuova: POST /api/segnalazioni
    nuova --> in_esame: pannello
    nuova --> accettata: pannello
    nuova --> respinta: pannello
    in_esame --> accettata: pannello
    in_esame --> respinta: pannello
    accettata --> in_esame: pannello (ritira la segnatura)
    respinta --> in_esame: pannello
    accettata --> [*]
    respinta --> [*]
```

- Il **pannello** riapre anche una segnalazione già decisa. La `PATCH` accetta qualunque transizione.
- `decisa_at` è la data della decisione; riaprire la segnalazione la azzera.
- Effetti per `tipo = segnatura`: diventando `accettata` la segnatura della portata è pubblicata in `fuoco_segnature`. Lasciando `accettata`, se era quella pubblicata, torna visibile l'ultima altra segnatura ancora accettata per lo stesso fuoco; se non ce ne sono, il fuoco resta senza. Tutto in transazione con `SELECT … FOR UPDATE`.
- Per `dato_errato` e `altro` cambia solo lo stato: il dato si corregge dal pannello o dalla scheda sul sito (§ 6.6).
- Per `localizzazione` cambia solo lo stato: le coordinate in `luoghi_geo` non si modificano (§ 6.5).

### 6.3 Immagine allegata

Una segnalazione può portare un'immagine del documento. La riduce il browser (lato lungo 1600 px, poi qualità e dimensioni più basse finché sta in 400 kB); ridisegnandola si perdono anche i metadati, posizione GPS compresa. Il server accetta solo byte che siano davvero un JPEG, altrimenti risponde `400`.

- Sta nella tabella `segnalazione_immagini` (migrazione `031`), separata perché elenchi e ricerche non la leggano.
- La vede solo la redazione, con `GET /api/admin/segnalazioni/:id/immagine`. Non è mai pubblicata.
- Si cancella nella stessa transazione della decisione. Riaprire la segnalazione non la riporta indietro.
- Tutte le immagini insieme occupano al massimo 100 MB. Oltre, o se il salvataggio fallisce, la segnalazione resta valida e la risposta ha `immagine_scartata: true`; il modulo avverte chi segnala.

Nessuno viene avvisato di una segnalazione nuova: le notifiche via FormSubmit e i link Accetta/Respingi sono stati rimossi. La redazione apre il pannello.

### 6.4 Pannello `/admin` e API della redazione

Ogni persona della redazione ha un proprio token casuale; nel database (tabella `redattori`) c'è solo lo SHA-256. Ci sono due ruoli: un redattore `base` modera, corregge i dati e vede le statistiche; un `admin` gestisce anche accessi, sistema e cache. Il primo admin si nomina da riga di comando, con l'utente completo del database:

```bash
npm run db:redattore -w catasto-backend -- aggiungi "Nome Cognome"  # mostra il token una volta sola
npm run db:redattore -w catasto-backend -- elenco
npm run db:redattore -w catasto-backend -- revoca 3                 # vale dalla richiesta successiva
npm run db:redattore -w catasto-backend -- ruolo 3 admin            # o base
npm run db:redattore -w catasto-backend -- riattiva 3               # con un token nuovo
```

La pagina `/admin` scambia il token con un cookie `HttpOnly; Secure; SameSite=Strict; Path=/api/admin`, valido 30 giorni. Con `Secure` il pannello funziona solo in HTTPS (e su `localhost`). Uscire cancella il cookie ma non invalida il token: se è compromesso va revocato. Dagli script si usa `Authorization: Bearer <token>`. Senza un token valido le rotte rispondono `401`.

| Metodo e percorso (sotto `/api/admin`) | Funzione |
|---|---|
| `POST` · `GET` · `DELETE /sessione` | accesso (`{"token": "…"}`), redattore corrente, uscita |
| `GET /segnalazioni?stato=&tipo=&q=&page=` | 50 per pagina, dalle più recenti; le segnalazioni identiche ancora aperte sono una riga sola, la prima arrivata, e `copie` dice quante altre ce ne sono; `conteggi` per stato conta le righe |
| `GET /segnalazioni/:id` | dettaglio: fuoco com'è adesso, posizione attuale del luogo, nota interna, copie, decisioni con autore |
| `GET /segnalazioni/:id/immagine` | immagine allegata (§ 6.3); `404` se non c'è |
| `GET` · `PATCH /fuochi/:id` | valori grezzi, liste di voci e modifiche precedenti di un fuoco; correzione (§ 6.6) |
| `PATCH /segnalazioni/:id` | `{ "stato", "stato_atteso", "nota_interna"?, "chiudi_copie"? }` |
| `GET /statistiche?giorni=7\|30\|90\|365` · `GET /qualita` | statistiche e completezza dei dati (§ 6.7) |
| `GET` · `POST /redattori` | *admin*: elenco con attività, ultimo accesso e storia; nuovo redattore (`{"nome", "ruolo"}`), con il token nella risposta |
| `PATCH /redattori/:id` | *admin*: `nome`, `ruolo`, `attivo: false` |
| `DELETE /redattori/:id` | *admin*: elimina chi non ha mai lavorato nel pannello, altrimenti `409` |
| `POST /redattori/:id/token` | *admin*: token nuovo, il precedente smette di valere; riattiva un sospeso |
| `GET /sistema` | *admin*: versione, database, migrazioni, variabili impostate o mancanti, mai i valori |
| `POST /cache` | *admin*: svuota le cache (§ 4.15) |

```bash
# Accetta la segnalazione 57 e respinge le copie identiche ancora aperte
curl -X PATCH -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"stato":"accettata","stato_atteso":"nuova","chiudi_copie":true}' \
  https://catasto.example.org/api/admin/segnalazioni/57
```

- **`stato_atteso`** è lo stato letto prima di decidere. Se nel frattempo è cambiato la risposta è `409` e non si scrive nulla.
- **Copie.** Sono identiche due segnalazioni con lo stesso tipo, oggetto, campo e valore proposto, maiuscole comprese. Con `chiudi_copie` diventano `respinta` con la nota «Copia della segnalazione #57», anche se la 57 è accettata: se restassero accettate, ritirarla farebbe tornare visibile una copia.
- **Registro.** Ogni cambio di stato aggiunge una riga a `modifiche` (stato prima e dopo, data, redattore), nella stessa transazione. `ModificheModel` è l'unico punto che ci scrive, e l'utente limitato dei siti può solo aggiungere righe. L'origine `email` compare solo nelle righe scritte quando esistevano i link.
- **Ruoli.** `requireAdmin` protegge in blocco le rotte degli admin (`403`). Un admin non cambia il proprio ruolo e non si sospende: siccome le operazioni bloccano le righe degli admin attivi e ricontrollano l'autore, ne resta sempre almeno uno. Si elimina solo chi non compare come autore nel registro (`eliminabile`), altrimenti `409`: chi ha lavorato si sospende. Ogni operazione sugli accessi è nel registro con `entita = 'redattore'`, senza token.
- **Dati personali.** Email e hash dell'IP si cancellano 6 mesi dopo la decisione (`decisa_at`). Il controllo gira a ogni nuova segnalazione e all'apertura dell'elenco.

### 6.5 Segnalazioni di localizzazione

Il tipo `localizzazione` («Localizzazione errata») segnala che un luogo della mappa è nel posto sbagliato. Riguarda un luogo (`id_registrazione`), non un fuoco: `id_fuoco` resta `NULL`. La migrazione `008` aggiunge il valore all'enum `tipo`, la colonna `id_registrazione` e l'indice `idx_segnalazioni_luogo`. Non c'è una chiave esterna verso le tabelle del dump, che un reimport ricrea: l'esistenza del luogo la verifica il service.

**Validazione.** Per `localizzazione` servono `id_registrazione` e almeno uno fra `valore_proposto` e `note`; `id_fuoco` e `campo` sono vietati. Per gli altri tipi `id_registrazione` è vietato. Un luogo inesistente dà `400` e non scrive nulla.

**Posizione attuale.** La scrive il server in `valore_attuale`, leggendola da `luoghi_geo`: il client non può indicarla. Il formato è `43.770100, 11.105200 (approssimata; Lastra a Signa)`, cioè latitudine e longitudine con sei decimali, poi certezza (`sicura`, `località`, `approssimata`, `solo piviere`, `non trovata`) e nome moderno, se presenti. Un luogo senza coordinate dà `non localizzato`, con gli stessi dettagli fra parentesi. Se la tabella `luoghi_geo` non esiste (migrazioni `006`–`007` non applicate) il luogo risulta non localizzato e la segnalazione non fallisce. `valore_proposto` è il testo libero dell'utente.

**Moderazione.** Il pannello mostra il luogo, la posizione attuale e quella proposta. Accettare o respingere cambia solo lo stato: le coordinate non cambiano da sole.

**Correzione.** Il flusso completo:

1. L'utente segnala il luogo dalla mappa.
2. La redazione decide dal pannello (§ 6.4).
3. Se la proposta è corretta, la redazione porta la correzione in `luoghi_geo` con `db:import-luoghi` (§ 11.4): la riga diventa `revisionato = 1` e una migrazione automatica successiva non la sovrascrive.

### 6.6 Correzione dei dati

Chi è collegato corregge un fuoco e la sua famiglia dalla scheda sul sito o da una segnalazione. `CorrezioneService` è l'unica scrittura della redazione su `fuochi` e `parenti`.

```json
PATCH /api/admin/fuochi/1234
{
  "modifiche": [
    { "campo": "imponibile", "prima": 120, "dopo": 210 },
    { "campo": "parente.3.eta", "prima": null, "dopo": 7 }
  ],
  "motivo": "Letto sulla carta 12r",
  "id_segnalazione": 57
}
```

- **Dati correggibili** (`CAMPI_CORREGGIBILI` in `campi.ts`): nome, volume, foglio, i cinque valori economici, le voci a elenco e i cinque dati di ogni membro. I valori sono quelli grezzi del database, quindi per una voce a elenco l'id. Il luogo non si cambia da qui, perché determina serie, quartiere e punto sulla mappa; la segnatura della portata si pubblica accettando la sua segnalazione. Aggiungere o togliere un membro non è possibile.
- **Tutto o niente.** Le righe si bloccano e ogni `prima` si confronta in Node con il valore attuale: la collation SQL ignora maiuscole e accenti e nasconderebbe un conflitto. Se uno è cambiato la risposta è `409` e non si scrive nulla.
- **Registro.** Ogni dato cambiato è una riga di `modifiche` con valori, motivo, redattore ed eventuale segnalazione. Il fuoco ha `entita = 'fuoco'` e chiave `1234`, un membro `entita = 'parente'` e chiave `1234/3`.
- `motivo` è obbligatorio. Dopo il salvataggio si svuotano le cache. Correggere non cambia lo stato della segnalazione: si decide a parte.

`GET /api/admin/modifiche?q=&page=` elenca le modifiche di fuochi e membri, 50 per pagina, le più recenti prima. `q` cerca nel nome, nel motivo e nel redattore, o per numero del fuoco. Le voci a elenco arrivano come etichette. `id_segnalazione` è `null` se il redattore ha modificato di sua iniziativa; `redattore` è `null` per le correzioni fatte con una migrazione.

### 6.7 Visite, statistiche e qualità dei dati

**Raccolta.** Il sito manda gli eventi con `sendBeacon` a `POST /api/visite`: un elenco di `{ "evento", "valore" }`, al massimo 50. Eventi e valori ammessi stanno in `packages/shared/src/statistiche.ts`; il resto si scarta. Non si registrano mai il testo cercato, i nomi o l'indirizzo di provenienza, di cui resta il dominio. Robot dichiarati e anteprime di Vercel non contano. La risposta è sempre `204`: un errore dei contatori non tocca il sito.

**Conservazione.** `statistiche_giorno` tiene solo i totali per giorno (fuso di Roma), evento e valore. I domini di provenienza sono al massimo 200 al giorno, poi `altro`.

**Visitatori stimati**, spenti finché `VISITATORI_STIMATI` non vale `true`. Un hash di IP e browser con una chiave casuale del giorno dice se quel visitatore si è già visto oggi. Chiave e hash dei giorni passati si cancellano alla prima visita del giorno e all'apertura delle statistiche; resta il totale. È un trattamento di dati personali, quindi va descritto nell'informativa prima di accenderlo.

**Lettura.** `GET /api/admin/statistiche` confronta il periodo con quello precedente, lungo uguale; il lavoro diviso per redattore (`per_redattore`) c'è solo per gli admin. `GET /api/admin/qualita` conta che cosa manca: portate, mestieri, membri, età, posizioni, etichette inglesi.

---

## 7. Traduzioni (`lang=en`)

### 7.1 Ambito

Il sito ha una versione inglese: il frontend aggiunge `?lang=en` a ogni richiesta quando l'inglese è attivo (in italiano non manda nulla). È riconosciuto solo `en`; qualunque altro valore, o nessuno, vale italiano e non produce mai un errore.

**Cosa si traduce.** Solo le etichette delle tabelle di lookup del dump (le traduzioni sono dati derivati; il valore della fonte resta quello italiano). Id, filtri e semantica delle ricerche restano identici. Luoghi (serie territoriali, quartieri, pivieri, popoli) e nomi di persona sono nomi propri e restano in italiano, come i messaggi di errore.

| Endpoint | Campi tradotti |
|---|---|
| `GET /api/filters` | `bestiame`, `rapporto`, `immigrazione`, `mestieri`, `particolaritaParente`, `casa` (`mestieri`, `casa` e `particolaritaParente` riordinati per etichetta tradotta) |
| `GET /api/catasto`, `POST /api/catasto/query` | `mestiere`, `bestiame`, `immigrazione`, `rapporto_mestiere`, `casa`, `particolarita_fuoco` |
| `GET /api/catasto/export`, `POST /api/catasto/query/export` | come la tabella, più i campi dei parenti; anche intestazioni delle colonne e metadati |
| `GET /api/catasto/sidebar` | `mestiere` |
| `GET /api/parenti/:id` | `parentela_desc`, `sesso`, `stato_civile`, `particolarita` |
| `GET /api/mestieri` | `Mestiere` (riordinato) |

Un valore senza traduzione resta in italiano. L'ordinamento SQL della tabella (`sort_by=mestiere`) resta quello dell'etichetta italiana.

### 7.2 Tabella e migrazioni

**Tabella `traduzioni_lookup`** (migrazione `002`): `tabella` (nome della tabella del dump: `mestieri`, `bestiame`, `rapporto_mestiere`, `immigrazione`, `casa`, `particolarita_fuoco`, `particolarita_parenti`, `rapporti_parentela`, `sesso_parenti`, `statocivile_parenti`), `valore_it`, `lingua` (`en`), `valore`. La chiave è l'**etichetta italiana**, non l'id: la tabella sta fuori dal dump, sopravvive ai reimport e si popola senza conoscere gli id. Il confronto ignora maiuscole, accenti e spazi superflui (collation `utf8mb4_unicode_ci` nel DB, stessa normalizzazione nel backend).

**Seed** (migrazione `003`): circa 590 traduzioni di valori plausibili — sesso, stato civile, parentela, casa, rapporto di lavoro, bestiame, immigrazione, particolarità e circa 250 grafie di mestieri del vocabolario del Catasto fiorentino del 1427/30 (Herlihy e Klapisch-Zuber, *Les Toscans et leurs familles*). Le righe che non corrispondono a valori del dump sono innocue; `INSERT IGNORE` non sovrascrive traduzioni già corrette.

**Etichette reali** (migrazione `004`): il dump usa descrizioni lunghe ("arte della lana, lanaiolo, ritagliatore, …"), che il seed di `003` non intercettava. `004` traduce le 226 etichette esportate dal database di produzione con `db:export-traduzioni` (tutte le tabelle di lookup) e, a differenza di `003`, aggiorna le righe già presenti. Funziona uguale su MySQL e TiDB.

**Cache.** Le traduzioni restano in memoria 10 minuti per lingua (la copia italiana dei filtri in cache non viene mai modificata: la traduzione ne fa una copia). Se la tabella non esiste (migrazione non applicata) o il DB dà errore, le risposte restano in italiano invece di andare in 500.

### 7.3 Completare le traduzioni

La redazione lavora su un CSV `tabella,valore_it,valore_en`:

```bash
# valori distinti del dump ancora senza traduzione (--tutte: anche quelli tradotti)
npm run db:export-traduzioni -w catasto-backend -- mancanti.csv
# compilata la colonna valore_en, import (righe vuote ignorate, esistenti aggiornate)
npm run db:import-traduzioni -w catasto-backend -- mancanti.csv

# dalla build (container)
node backend-catasto/dist/scripts/export-traduzioni.js > mancanti.csv
node backend-catasto/dist/scripts/import-traduzioni.js mancanti.csv
```

Il CSV segue RFC 4180 (campi con virgole o apici fra doppi apici). L'import è transazionale e il backend vede le nuove traduzioni entro 10 minuti.

---

## 8. Migrazioni

Il dump dell'Archivio (`init/Catasto.sql`) contiene i dati storici (dati della fonte). Le tabelle applicative (`segnalazioni`, `fuoco_segnature`, `redattori`, `modifiche`, `traduzioni_lookup`, `luoghi_geo`, `schema_migrations`) sono create dal runner in `src/scripts/migrate.ts`, che applica in ordine i file `migrations/*.sql` non ancora registrati. La migrazione `008` modifica `segnalazioni` (§ 6.5).

La ricerca in tabella legge `fuoco_segnature`: senza migrazioni risponde 500.

- **Docker**: il container del backend applica le migrazioni mancanti a ogni avvio, prima di far partire il server. Se una migrazione fallisce il container si ferma (e il compose lo riavvia): l'errore è in `docker compose logs app`.
- **Più istanze**: il runner prende il lock MySQL `catasto_migrations` (`GET_LOCK`) prima di leggere `schema_migrations`. Se più istanze partono insieme, una applica le migrazioni e le altre aspettano, poi le trovano già registrate. L'attesa massima è `MIGRATION_LOCK_TIMEOUT` secondi (default 300); oltre, il runner esce con errore.
- **Sviluppo**: vanno eseguite a mano.

```bash
# sviluppo (legge backend-catasto/.env)
npm run db:migrate -w catasto-backend

# container, a mano (di norma non serve)
docker compose exec app node backend-catasto/dist/scripts/migrate.js
```

### 8.1 Codici speciali delle età

La fonte ([ACRH 7458](https://journals.openedition.org/acrh/7458), colonna `A1`) dà le età in anni compiuti, con cinque codici. La migrazione `014` traduce i due che non sono età; gli altri restano nel database e li spiega il frontend:

| Codice | Significato | Persone | Nel database dopo la `014` | Nel portale |
|---|---|---|---|---|
| 89 | meno di un anno | 8.783 | `0` | «meno di 1 anno» |
| 79 | età non dichiarata o ignota | 5.250 | `NULL` | «-», contata fra le età non indicate |
| 81 | 79 o 81 anni | 97 | `81` | «79 o 81» |
| 91 | 89 o 91 anni | 16 | `91` | «89 o 91» |
| 99 | 99 anni o più | 88 | `99` | «99 o più» |

Nella ricerca, nelle medie e nella piramide 81, 91 e 99 valgono come numeri. La `014` corregge anche refusi in dodici etichette di lookup e aggiunge le traduzioni con le nuove chiavi.

> **Attenzione** — La `014` modifica tabelle del dump. Se si reimporta il dump conservando `schema_migrations`, i codici tornano e il runner la salta: va cancellata la sua riga (`DELETE FROM schema_migrations WHERE name = '014_eta_codici_speciali.sql';`) e rilanciato `db:migrate`. Rieseguirla è sicuro.

### 8.2 Nomi tagliati a 10 lettere

`Nome_Fuoco` unisce prenome, patronimico e cognome. Nel dump i primi due si fermano quasi sempre a 10 lettere, e quelli più lunghi sono tagliati: `FILIPPO BRUNELLESC` è Filippo di Brunellesco, l'architetto. La colonna non c'entra (`varchar(255)`).

La migrazione `025` completa **Brunellesco** nei fuochi 7696, 8232 e 8242. Gli altri nomi restano come nella fonte: 128 forme finiscono in consonante (`BALDASSARR`, `GIOVANNELL`) e sono di certo tagliate, ma la vocale mancante non è sempre sicura. Quelle tagliate dopo una vocale non si distinguono dai nomi interi di 10 lettere.

Anche la `025` modifica una tabella del dump: dopo un reimport vale l'avvertenza della `014` (§ 8.1).

### 8.3 Nomi corretti da una segnalazione

Accettare una segnalazione di dato errato cambia solo il suo stato: il dato si corregge con una migrazione, che controlla il valore atteso prima di cambiarlo.

La migrazione `026` corregge il fuoco 55915 (Montagna di Pistoia, Com. Piteglio, vol. 265, c. 536): `GIOVANNI RUTELLINI` diventa `GIOVANNI ANTELLINI`. Dopo un reimport del dump vale l'avvertenza della `014` (§ 8.1).

---

## 9. Variabili d'ambiente

| Variabile | Default | Uso |
|---|---|---|
| `PORT` | `3005` | Porta HTTP |
| `NODE_ENV` | — (`production` nell'immagine Docker) | In produzione maschera i 5xx e blocca l'avvio se `SEGNALAZIONI_SALT` ha il valore di esempio del repository |
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | — | Connessione MySQL |
| `DB_PORT` | `3306` | |
| `DB_SSL` | `false` | `true` attiva TLS ≥ 1.2 con verifica del certificato |
| `DB_CONNECTION_LIMIT` | `50` (`5` su Vercel) | connessioni massime del pool per processo / istanza della funzione |
| `DB_QUERY_TIMEOUT` | `10` | secondi oltre i quali il database interrompe una ricerca: `422` con un messaggio. `0` = nessun limite. Gli export hanno un limite proprio di 5 minuti; le statistiche si calcolano al massimo due alla volta per processo |
| `STATIC_DIR` | non impostata | Cartella della build del frontend da servire insieme all'API (impostata nell'immagine Docker; vuota in sviluppo e su Vercel) |
| `CORS_ORIGIN` | vuota = tutte le origini | Origini ammesse, separate da virgola |
| `TRUST_PROXY` | non impostata | Numero di reverse proxy davanti al backend (vuota se la porta è esposta direttamente, di solito `1` dietro un proxy, `1` su Vercel). Accetta anche `true`/`false` o nomi come `loopback`, ma `true` fa fidare di qualunque `X-Forwarded-For`: usare un numero |
| `SEGNALAZIONI_SALT` | da impostare in produzione | Salt dell'hash degli IP; senza, il limite di segnalazioni per IP salvato nel database non funziona (§ 6.1) |
| `VISITATORI_STIMATI` | — | `true` accende la stima dei visitatori diversi (§ 6.7) |
| `COMMIT_SHA` | — | Versione mostrata nel pannello; la scrive la build dell'immagine Docker. Su Vercel vale `VERCEL_GIT_COMMIT_SHA` |
| `EXPORT_MAX_ROWS` | `100000` | Numero massimo di fuochi di un export; oltre, `400` con un messaggio |
| `FILTERS_CACHE_TTL` | `3600` | Durata in secondi della cache delle opzioni dei filtri; `0` = senza scadenza. Per svuotarla subito: `POST /api/admin/cache` |
| `SHARED_STATE` | vuota = `memory` | Che cosa passa dal database: `cache` l'invalidazione delle cache (una sola istanza, ma database comune a un altro sito), `mysql` anche i rate limit (più istanze) (§4.3, §4.15). Un valore diverso da `memory`/`cache`/`mysql` blocca l'avvio |
| `MIGRATE_ON_START` | `true` | Solo immagine Docker: `false` salta le migrazioni all'avvio (§8), per un utente del database limitato |
| `MIGRATION_LOCK_TIMEOUT` | `300` | Secondi di attesa del lock delle migrazioni (§8) |

Esempio completo per la produzione, con valori fittizi: [`.env.prod.example`](../.env.prod.example).

---

## 10. Script e test

### 10.1 Comandi

| Comando (in `backend-catasto/`) | Effetto |
|---|---|
| `npm run dev` | `tsx watch src/server.ts` |
| `npm run build` | `tsup` → `dist/server.js` e `dist/scripts/*.js` (migrazioni, export/import traduzioni, export luoghi) |
| `npm start` | avvia `dist/server.js` |
| `npm run db:migrate` | migrazioni da sorgente (`tsx`) |
| `npm run db:migrate:prod` | migrazioni dalla build |
| `npm run db:redattore -- aggiungi "Nome" \| elenco \| revoca <id> \| riattiva <id> \| ruolo <id> admin\|base` | accessi al pannello `/admin` (§ 6.4) |
| `npm run db:export-traduzioni [-- file.csv]` | CSV dei valori di lookup senza traduzione inglese |
| `npm run db:import-traduzioni -- file.csv` | importa il CSV compilato in `traduzioni_lookup` |
| `npm run db:export-luoghi [-- file.csv]` | CSV dei luoghi (`id_registrazione`) con nomi non uniti, codici originali della fonte, numero di fuochi e avvisi sulle anomalie (§ 11.1), per la localizzazione sulla mappa |
| `npm run db:import-luoghi -- file.csv [--automatico] [--sql]` | Importa in `luoghi_geo` le coordinate dei luoghi (§ 11.4) |
| `npm run repetti:luoghi -- <cartella repetti_data> [file.csv]` | CSV dei luoghi del Dizionario del Repetti con attributi e coordinate, note o calcolate dalla distanza (§ 11.2); non usa il database |
| `npm run toponimi:punti -- RETORE.dbf punti.csv [wikidata.csv]` | CSV dei toponimi georeferenziati di RETORE e delle chiese di Wikidata (§ 11.3); non usa il database |
| `npm run repetti:abbina -- luoghi.csv repetti-luoghi.csv [file.csv] [--punti=punti.csv]` | Abbinamento fra luoghi del catasto, voci del Repetti e toponimi, con coordinate proposte e certezza (§ 11.3); non usa il database |
| `npm run repetti:differenze -- prima.csv dopo.csv [file.csv]` | Luoghi che cambiano fra due abbinamenti, dai più spostati (§ 11.3); non usa il database |
| `npm run lint` | ESLint, con la configurazione condivisa `eslint.config.base.mjs` della root |
| `npm test` | test unitari (`vitest run`, database simulato) |
| `npm run test:integration` | test di integrazione su un MySQL o TiDB vero (vedi sotto) |

### 10.2 Test unitari

I **test unitari** (vitest, database sempre simulato) coprono query builder semplice e AST (compresi liste geografiche, ordinamento stabile e AST troppo annidati), controller di ricerca, middleware (accesso della redazione, errori), `validation.ts`, cache delle opzioni dei filtri, cambi di stato delle segnalazioni (con il ripristino della segnatura precedente), validazione della creazione (comprese le regole di `localizzazione`), creazione di una segnalazione di localizzazione con la posizione attuale (`segnalazione.create.test.ts`), salvataggio dell'immagine, controllo dei JPEG, `TRUST_PROXY`, `toPages` del manifest, l'associazione portata→volume e le traduzioni (parsing di `lang`, normalizzazione, fallback, cache, CSV di export/import).

### 10.3 Test di integrazione

I **test di integrazione** (`test/integration/`) eseguono le query compilate su un database vero, MySQL 8 o TiDB: il setup cancella tutte le tabelle del database indicato, carica il dump di prova `test/fixtures/catasto-fixture.sql` (pochi fuochi scelti per i casi limite) e applica le migrazioni con lo stesso runner della produzione. Il database si indica **solo** con variabili `TEST_DB_*`, mai con le `DB_*` del backend, e il nome deve contenere `test`:

```bash
# backend-catasto/.env.test (ignorato da git)
TEST_DB_HOST=127.0.0.1
TEST_DB_USER=catasto
TEST_DB_PASSWORD=catasto
TEST_DB_NAME=catasto_test

npm run test:integration -w catasto-backend
```

I test di `admin.test.ts` provano le rotte `/api/admin` dall'accesso alla revoca: segnatura accettata con le copie, conflitto `409`, registro, cancellazione dei dati personali e righe scritte dalla migrazione `027`. I test di `segnalazioni.test.ts` creano una segnalazione di localizzazione su un luogo del dump di prova, controllano la posizione attuale salvata e che accettarla non cambi `luoghi_geo`, e che un luogo inesistente dia `400`. `correzione-luoghi.test.ts` esegue le migrazioni `012` e `013`, anche due volte di seguito, su tabelle temporanee con le righe del dump che le riguardano.

`eta-codici.test.ts` esegue la migrazione `014`, anche due volte di seguito, su tabelle temporanee con i codici e le etichette del dump reale. `nomi-tagliati.test.ts` fa lo stesso con la `025` e controlla che cambino solo i tre nomi attesi, `nome-giovanni-antellini.test.ts` con la `026` e il suo unico fuoco.

`posizione-san-miniato.test.ts` esegue la migrazione `015` sulle coordinate vere della `007` e della `011`, in una tabella temporanea, e controlla che si spostino solo i 19 luoghi previsti. `posizione-luoghi-sbagliati.test.ts` fa lo stesso con la `016` e i suoi 55 luoghi, con la `017` e i suoi 72, con la `018` e i suoi 92, con la `019` e i suoi 46 e con la `020` e i suoi 140.

`posizione-porte-prato.test.ts` esegue la `021` allo stesso modo e controlla che si spostino solo le otto porte di Prato, ognuna su un punto suo. `posizione-contado-prato.test.ts` fa lo stesso con la `022` e i suoi 22 luoghi, e controlla che sul punto della città non ne resti nessuno. `posizione-tutto-il-contado.test.ts` esegue la `023` dopo tutte le precedenti e controlla i 238 luoghi, le loro certezze, quelli letti su CASTORE e i pochi punti condivisi. `posizione-firenze-san-miniato.test.ts` esegue la `024` e controlla i suoi 27 luoghi: gli otto popoli fuori delle mura lasciano il punto della città, ognuno per la sua porta.

In CI girano in due job, uno con il servizio `mysql:8.0` e uno con `pingcap/tidb`, il database di produzione. Un test che ha bisogno di una tabella temporanea usa `nascondiConTemporanea` (`tabelle-temporanee.ts`): TiDB non accetta `ALTER TABLE` su quelle temporanee.

---

## 11. Limiti noti

I problemi emersi dalla revisione del codice di settembre 2026 sono stati corretti; lo storico è in [Revisione del codice](revisione-codice.md). Resta un comportamento da conoscere:

| Area | Descrizione |
|---|---|
| Più istanze | Con `SHARED_STATE` vuota rate limit e cache sono per processo: con più istanze i limiti valgono per istanza e l'invalidazione delle cache raggiunge solo l'istanza che la riceve. Impostare `SHARED_STATE=mysql` (§9). Le cache delle statistiche (60 s) e dei manifest IIIF restano comunque per istanza: scadono da sole. |

### 11.1 Luoghi e anomalie dei dati geografici

La mappa usa come luogo l'`id_registrazione` (combinazione completa serie/quartiere/piviere/popolo): in città il gonfalone, che il dump registra in `id_piviere`; nel contado il popolo; nelle città con un solo record la città intera. Le anomalie elencate qui **non** vengono corrette nei dati storici (fanno eccezione i fuochi nel luogo sbagliato, sotto): le gestisce la mappa, e `db:export-luoghi` le elenca nella colonna `avvisi` (funzione `avvisiLuogo` in `utils/luoghi-csv.ts`, riusabile dall'API). Valori rilevati sul dump di febbraio 2026 dopo la migrazione `012`:

| Avviso | Luoghi | Fuochi | Descrizione e trattamento |
|---|---|---|---|
| `quartiere_mancante` | 0 | 0 | Serie 1: prima della `012` i gonfaloni di Santo Spirito (Nicchio, Ferza, Drago verde) avevano `id_quartiere` NULL. |
| `luogo_aggregato` | 15 | 3.125 | Né piviere né popolo (Cortona, Arezzo, Montepulciano, parte di San Gimignano e Colle): tutti i fuochi cadono su un punto unico, da dichiarare nella scheda del luogo. |
| `senza_fuochi` | 16 | 0 | Luoghi senza fuochi registrati: la mappa non li mostra e i codici originali sono vuoti. |

I codici originali (`old_*`) vengono dai fuochi, che per ogni luogo hanno tutti gli stessi. Non si usa `t_mappa_conversione`: è slittata e per 514 luoghi su 1.740 dà codici diversi.

Altra anomalia nota, senza avviso per riga: `t_quartieri` contiene doppioni (4 e 5 Santo Spirito, 2 e 6 Santa Maria Novella), irrilevanti per la mappa perché l'unità è `id_registrazione`.

**Fuochi nel luogo sbagliato.** Ogni fuoco conserva i codici della fonte (`Serie_Fuoco`, `Quartiere_Fuoco`, `Gonfalone_Fuoco`, `Popolo_Fuoco`), ma nel dump l'`id_registrazione` viene da `t_mappa_conversione`, slittata in alcuni punti. La migrazione `012` riporta 3.351 fuochi al luogo indicato dal [codice delle località](https://journals.openedition.org/acrh/7458) pubblicato con la fonte; cambia solo il luogo, non nomi, volumi, carte o importi:

| Fuochi | Prima | Dopo |
|---|---|---|
| 2.820 | Firenze 1427, Santo Spirito: Scala, Nicchio, Ferza e Drago verde sotto Nicchio, Ferza, Drago verde e Carro | Ciascuno nel suo gonfalone; Scala è il luogo 1754 |
| 469 | 19 comuni della podesteria di Lari e Crespina sotto cappelle di Pisa, comuni di Peccioli e Colleoli | Ciascuno nel suo comune (1398–1416) |
| 60 | «Cittadini salvatici» di Pisa sotto la cappella di San Chimento | Luogo 1755 |
| 1 | San Gimignano sotto Santa Croce | Città di San Gimignano (1647) |
| 1 | Firenze 1428-1429, San Giovanni senza gonfalone, sotto il Nicchio | Luogo 1756 |

`t_mappa_conversione` resta com'è nel dump. I luoghi diventano 1.756. La `013` allinea `luoghi_geo.chiave_nomi` di Nicchio, Ferza e Drago verde al quartiere aggiunto. Entrambe si possono rieseguire senza effetti.

### 11.2 Luoghi del Dizionario del Repetti

Per localizzare i luoghi del contado e del dominio si parte dal *Dizionario geografico fisico storico della Toscana* di Emanuele Repetti (1833–1846), nei dati CC0 di [joeyates/repetti_data](https://github.com/joeyates/repetti_data): cinque volumi di voci e `coordinates.json` con le coordinate di circa 2.000 luoghi, in gran parte inserite a mano.

```bash
git clone --depth 1 https://github.com/joeyates/repetti_data.git
npm run repetti:luoghi -w catasto-backend -- repetti_data repetti-luoghi.csv
```

Lo script non usa il database (`utils/repetti.ts`, con test). Dall'intestazione di ogni voce ("Villata [...] nel piviere di S. Pietro in Bossolo, Comunità e circa 4 miglia toscane a grecale di Certaldo, Giurisdizione di Castel Fiorentino, Diocesi e Compartimento di Firenze") ricava tipo, dedicazione, piviere, comunità, giurisdizione, diocesi, compartimento e la distanza da un luogo di riferimento; esclude i rinvii ("Vedere ..."), che usa però come nomi alternativi della voce di destinazione.

**Coordinate.** Quelle di `coordinates.json` (`fonte_coordinate` = `manual`, `text`), oppure, se mancano, calcolate dalla distanza (`distanza`): un miglio toscano = 1,6537 km, direzioni dalla rosa dei venti a otto punte, anche composte ("grecale-levante"). Fra omonimi del riferimento si sceglie per valle (contesto della voce), poi titolo identico, diocesi e lunghezza della voce; i nomi comuni ("del Borgo", "di questa città") non si risolvono. I punti di `coordinates.json` riconosciuti sbagliati si correggono in `CORREZIONI` (`utils/repetti.ts`), prima di ogni calcolo: San Miniato, Pescia, Poggibonsi, Borgo a Buggiano, Vinci, Subbiano e Monte Petroso.

Risultati sui dati del 2026 (5.663 voci di luogo su 9.370):

| | Voci |
|---|---|
| Con coordinate | 3.708 (1.940 da `coordinates.json`, 1.768 calcolate dalla distanza) |
| Riferimento non trovato / ambiguo | 331 / 10 |
| `coordinate_incoerenti` (coordinate note a più di 10 km dalla posizione calcolata dal testo) | 118 |

**Precisione.** Dove le coordinate sono note, la posizione calcolata dal testo dista in mediana 2,4 km (75° percentile 4,8 km, 90° percentile 12 km). Le voci `coordinate_incoerenti` hanno un errore nelle coordinate di partenza (omonimo sbagliato, longitudine del testo convertita male) o nel testo: vanno riviste prima dell'uso. Le posizioni calcolate sono approssimate all'ordine del chilometro e vanno dichiarate come tali sulla mappa.

### 11.3 Abbinamento fra catasto, Repetti e toponimi

```bash
npm run db:export-luoghi -w catasto-backend -- luoghi.csv
npm run toponimi:punti -w catasto-backend -- RETORE.dbf punti.csv wikidata.csv
npm run repetti:abbina -w catasto-backend -- luoghi.csv repetti-luoghi.csv abbinamenti.csv --punti=punti.csv
npm run repetti:differenze -w catasto-backend -- abbinamenti-prima.csv abbinamenti.csv differenze.csv
```

`repetti:abbina` (`utils/abbina-luoghi.ts`, `utils/pivieri.ts`; non usa il database) propone per ogni luogo del catasto le coordinate e un livello di **certezza**:

| Certezza | Significato |
|---|---|
| `sicura` | Popolo: santo e località nello stesso toponimo, dentro il piviere, oppure voce del Repetti con coordinate note e la stessa dedicazione. Altri luoghi: voce del Repetti con coordinate note (`coordinates.json`), confermata dal piviere o dalla vicinanza alla pieve (15 km; 30 km per comuni e podesterie), senza candidati a pari merito |
| `localita` | Popolo: trovato il paese ma non la chiesa. La voce del Repetti ha un'altra dedicazione o nessuna, oppure c'è solo il toponimo della località |
| `approssimata` | Voce trovata ma con coordinate calcolate dalla distanza, senza conferma del piviere, a pari merito con altre, con coordinate incoerenti, lontana dalla pieve (fino a 40 km) o in disaccordo con la chiesa trovata (`fonti_discordi`) |
| `solo_piviere` | Luogo non localizzato: coordinate della pieve, dell'unità superiore, della città (cappelle e contrade) o del centro dei popoli del piviere |
| `non_trovata` | Né il luogo né l'unità superiore; i gonfaloni di Firenze (`gonfalone_firenze`), che la mappa mostra a parte (`firenze`, § 4.18) |

**Nomi.** Il nome del popolo si scompone in dedicazione e località ("Pop. S. Donato a Legnone e Bagnolo" → S. Donato; Legnone, Bagnolo); i candidati del Repetti sono le voci con quel nome nel titolo, nelle varianti, nei rinvii o come popolo citato. Il confronto ignora maiuscole, accenti, `J`/`I`, spazi interni e preposizioni articolate e rende equivalenti le grafie dei santi (Piero/Pietro, Agnolo/Angelo, Iacopo/Giacomo...). La pieve fa da vincolo; a parità contano piviere, dedicazione, nome della serie (es. "Val di Nievole"), coordinate note. Le cappelle delle città si cercano solo entro 4 km dalla città.

**Toponimi.** Con `--punti` i popoli si cercano anche fra i toponimi georeferenziati preparati da `toponimi:punti`:

- **RETORE**, Repertorio Toponomastico Regionale della Regione Toscana, licenza CC BY: `RETORE.dbf` nello [shapefile](http://www502.regione.toscana.it/geoscopio/download/tematici/repertorio_toponomastico_regionale/REpertorioTOponomasticoREgionale.zip) (85 MB). Raccoglie i nomi dei catasti storici, dell'IGM, della carta tecnica e del catasto moderno; molte etichette dei catasti storici sono proprio "Popolo di S. ...". Il campo che rimanda al Repetti (`repetti_id`) non si usa: contiene abbinamenti sbagliati.
- **Wikidata** (CC0, facoltativo): gli edifici di culto, CSV di <https://query.wikidata.org> con questa interrogazione.

```sparql
SELECT ?i ?l ?c WHERE {
  SERVICE wikibase:box { ?i wdt:P625 ?c .
    bd:serviceParam wikibase:cornerSouthWest "Point(10.2 42.9)"^^geo:wktLiteral ;
                    wikibase:cornerNorthEast "Point(12.2 44.25)"^^geo:wktLiteral . }
  VALUES ?k { wd:Q16970 wd:Q317557 wd:Q1509716 wd:Q44613 wd:Q160742 wd:Q3575878 wd:Q108325 }
  ?i wdt:P31 ?k ; rdfs:label ?l . FILTER(lang(?l) = "it")
}
```

La fonte e la licenza sono citate nella nota della mappa: CC BY richiede l'attribuzione.

**Centro del piviere.** Il nome della pieve non basta: "Decimo", "Sesto", "Ripoli", "Sillano" hanno omonimi in tutta la Toscana, e una pieve sbagliata sposta tutti i suoi popoli. Nei pivieri del contado fiorentino sono i popoli a scegliere: ognuno vota i punti con il suo nome (la chiesa vale il doppio della sola località, i nomi comuni meno) e il centro è dove si addensano entro 8 km. Il centro vale solo con almeno 3 popoli concordi, metà dei votanti e un netto distacco dalla migliore alternativa lontana; poi si prende la pieve omonima vicina al centro, se c'è. Sul dump di febbraio 2026 hanno un centro 84 pivieri su 91, e in 19 cambia la pieve. Vicariati, leghe e comuni non votano: portano il nome di un centro noto.

Risultati sul dump di febbraio 2026 con le correzioni della `012` (60.976 fuochi, 1.756 luoghi), in luoghi:

| Certezza | Solo Repetti (`007`) | Con i toponimi (`011`) | di cui popoli, prima | di cui popoli, dopo |
|---|---|---|---|---|
| `sicura` | 467 | 597 | 244 | 374 |
| `localita` | — | 256 | — | 256 |
| `approssimata` | 546 | 314 | 317 | 83 |
| `solo_piviere` | 525 | 400 | 263 | 140 |
| `non_trovata` | 218 | 189 | 31 | 2 |

In fuochi, prima (`007`) e dopo (`011`):

| Certezza | Esclusa Firenze (50.972 fuochi), prima | Dopo | Popoli del contado fiorentino (19.340 fuochi), prima | Dopo |
|---|---|---|---|---|
| `sicura` | 39,9% | 45,1% | 35,9% | 50,0% |
| `localita` | — | 9,1% | — | 24,0% |
| `approssimata` | 24,9% | 16,1% | 31,1% | 7,1% |
| `solo_piviere` | 28,0% | 23,6% | 29,7% | 18,7% |
| `non_trovata` | 7,2% | 6,0% | 3,3% | 0,2% |

Fra i 189 `non_trovata` ci sono i 49 luoghi di Firenze (10.004 fuochi). I popoli che condividono il punto con un altro popolo scendono da 205 a 68.

**Precisione.** Sui popoli con voce del Repetti a coordinate note e stessa dedicazione, il toponimo trovato senza usare quella voce dista in mediana 0,3 km per santo e località (76 popoli, 96% entro 2 km) e 0,2 km per la sola località (31 popoli, 90% entro 2 km). Sono i popoli più facili: sugli altri l'errore può essere maggiore.

Il CSV elenca per ogni luogo la fonte, la voce scelta, la pieve, la distanza dalla pieve, i candidati alternativi con punteggio e il motivo della certezza: va rivisto a mano prima dell'import. `repetti:differenze` confronta due abbinamenti e tiene solo i luoghi che cambiano, dai più spostati, con i valori di prima; il suo CSV si importa come quello degli abbinamenti.

### 11.4 Coordinate nel database: `luoghi_geo`

La migrazione `006` crea `luoghi_geo` (fuori dal dump, come le altre tabelle applicative): una riga per `id_registrazione` con `lat`, `lng`, `certezza`, `nome_moderno`, `fonte`, `chiave_nomi` (serie|quartiere|piviere|popolo al momento dell'abbinamento, per accorgersi di una rinumerazione dopo un reimport), `note` e `revisionato`. La `007` la riempie con gli abbinamenti automatici del § 11.3, non rivisti: il prototipo della mappa funziona appena applicate le migrazioni. La `010` aggiunge la certezza `localita` e la `011` aggiorna i soli luoghi che cambiano con i toponimi e i centri dei pivieri (§ 11.3). La `015` sposta San Miniato al suo posto: i due terzieri, i 15 luoghi del contado che ne prendono la posizione e i due calcolati da lì, Leporaia e Montebicchieri. La `016` corregge 55 luoghi messi nel punto sbagliato (gradi stampati male nel Repetti, omonimi scambiati e luoghi che ne prendevano la posizione), controllati uno per uno e quindi `revisionato = 1`. La `017` fa lo stesso con 72 luoghi scambiati con un omonimo fuori dalla loro circoscrizione; tre che non si trovano diventano `non_trovata`. La `018` porta sui loro paesi i luoghi del contado di Pisa, che in gran parte stavano sul punto del capoluogo della podesteria, e corregge gli ultimi 12 omonimi: 92 luoghi, di cui uno diventa `non_trovata`. La `019` fa lo stesso con 46 luoghi dei contadi di Arezzo, Cortona e Castiglion Fiorentino; per Montepetroso il punto viene da OpenStreetMap, perché RETORE non ne ha il nome. La `020` riguarda 140 luoghi del contado: 122 non avevano un punto e 18 erano fuori posto, quasi tutti a San Gimignano. Ne restano `approssimata` 17; venti nomi non si trovano e restano `non_trovata`. Il punto di Fontanella viene da OpenStreetMap. La `021` mette al loro posto le otto voci di Prato (618-625), che sono le otto porte del cerchio vecchio descritte dal Repetti: le coordinate sono stimate sul catasto ottocentesco, con una precisione di circa 50-100 m, e quattro restano `approssimata`. La `022` sistema 22 luoghi del contado di Prato: 16 stavano sul punto della città, sei erano fuori posto (Solano e Capraia era a Capraia sull'Arno). I punti vengono da RETORE, messi sulla chiesa o sul borgo nelle mappe di CASTORE, e sono confrontati con la carta comunale dei popoli del Cinquecento. Restano `approssimata` Gello, la cui chiesa non esiste più, e Monterubiolo, riconosciuto per deduzione in Montalbiolo. La `023` ripete quel controllo su tutti i luoghi non ancora rivisti e ne sistema 238: 120 non avevano un punto loro e 118 erano fuori posto, 38 dei quali dati per `sicura` o `localita` (Marcignana era a San Gimignano, a 23 km). I nomi vengono da RETORE, con il Repetti per i dubbi; 227 punti sono stati poi letti uno per uno sulle mappe del catasto ottocentesco (CASTORE, Regione Toscana) e portati sulla chiesa o sul borgo, perché RETORE dà spesso la posizione della scritta. Ne diventano `sicura` 206, `localita` 15 e `approssimata` 16, e S. Bartolo a Castello resta `solo_piviere`, sul punto giusto di Dicomano. La `024` sistema 27 luoghi che la `023` non toccava. Otto sono i popoli «fuori delle mura» di Firenze, che stavano tutti sul punto della città: ognuno va appena fuori dalla porta della sua parrocchia, presa dal [gazetteer della Brown University](https://cds.library.brown.edu/projects/florentine_gazetteer/toc.php) e letta su CASTORE; sono `localita`, tranne S. Maria Novella, che non ha una porta sua ed è `approssimata`. Gli altri 19 sono del contado di San Miniato e del piviere di Fabbrica: S. Bartolomeo alla Badia era a 14 km, alla Badia di Carigi, e va alla Badia di Santa Gonda; Monteraggiana, riconosciuta per deduzione in Reggiana, è `approssimata`. Restano dove erano S. Giovanni (777), S. Maria degli Scalzi (348) e S. Agnolo a Tubbiana (119): il primo è la parrocchia del Battistero, gli altri due non si trovano.

Le coordinate si correggono anche a partire dalle segnalazioni di localizzazione accettate (§ 6.5): la redazione le verifica e le importa con lo stesso comando.

Le revisioni si importano dal CSV degli abbinamenti corretto a mano (colonne `id_registrazione`, `lat`, `lng`, `certezza`, facoltative `nome_moderno`, `fonte`, `note`):

```bash
npm run db:import-luoghi -w catasto-backend -- abbinamenti-rivisti.csv        # revisionato = 1, sovrascrive
npm run db:import-luoghi -w catasto-backend -- abbinamenti.csv --automatico   # non tocca le righe revisionate
npm run db:import-luoghi -w catasto-backend -- abbinamenti.csv --sql > migrations/00N_….sql
```

L'import è transazionale e rifiuta il file intero se una riga è incoerente (certezza sconosciuta, coordinate fuori dominio o mancanti per una certezza che le richiede), indicando la riga. Una migrazione automatica successiva (come la `007`) non sovrascrive mai le righe revisionate.

---

## 12. Riferimenti e fonti

- Herlihy, David, e Christiane Klapisch-Zuber. *Les Toscans et leurs familles. Une étude du catasto florentin de 1427*. Paris: Presses de la Fondation nationale des sciences politiques – Éditions de l'EHESS, 1978.
- Dati digitalizzati: ACRH, <https://journals.openedition.org/acrh/7458> (dump `init/Catasto.sql`; fonte citata nei metadati degli export).
- Immagini: Archivio di Stato di Firenze, Portale Archivi Nazionali, servizio IIIF (manifest restituiti da `GET /api/catasto/manifest/:id`).

---

## 13. Registro delle modifiche

| Versione | Data | Autore | Descrizione |
|---|---|---|---|
| 1.x | — | — | Versioni precedenti, senza registro |
| 2.0 | 2026-10-29 | Pasquale Ruotolo | Riscrittura secondo CAT-DOC-00 e traduzione inglese |
| 2.1 | 2026-11-01 | Pasquale Ruotolo | `app.ts` separato da `server.ts`, Vercel Function, `static.ts` per servire il frontend, variabili `STATIC_DIR` e `DB_CONNECTION_LIMIT` |
| 2.2 | 2026-11-01 | Pasquale Ruotolo | Più istanze: `SHARED_STATE`, rate limit e invalidazione delle cache su MySQL, lock delle migrazioni, `/health/live` e `/health/ready` |
| 2.3 | 2026-11-01 | Pasquale Ruotolo | Luoghi per la mappa: `db:export-luoghi`, anomalie dei dati geografici (§ 11.1), luoghi del Repetti (§ 11.2) e abbinamento (§ 11.3), tabella `luoghi_geo` e API della mappa (§ 4.18, § 11.4) |
| 2.4 | 2026-11-01 | Pasquale Ruotolo | Segnalazioni di localizzazione sui luoghi della mappa: tipo `localizzazione` e campo `id_registrazione` (§ 6.1, § 6.5), migrazione `008`, moderazione e flusso di correzione con `db:import-luoghi`, `id_registrazione` nella vista tabella (§ 4.5), test (§ 10) |
| 2.5 | 2026-12-23 | Antonio Orfitelli | Popoli e pivieri: toponimi di RETORE e Wikidata, centro del piviere dai suoi popoli, certezza `localita`, comandi `toponimi:punti` e `repetti:differenze` (§ 11.3), migrazioni `010` e `011` (§ 11.4) |
| 2.6 | 2026-12-23 | Antonio Orfitelli | Fuochi riportati al luogo dei codici originali: gonfaloni di Santo Spirito, podesteria di Lari e Crespina, Cittadini salvatici di Pisa (§ 11.1), migrazioni `012` e `013`, test (§ 10); l'invalidazione svuota anche le cache di statistiche e mappa (§ 4.15) |
| 2.7 | 2026-12-23 | Antonio Orfitelli | Codici speciali delle età (§ 8.1): migrazione `014`, note negli export, refusi nelle etichette di lookup, test (§ 10) |
| 2.8 | 2026-12-23 | Antonio Orfitelli | Mappa: blocco `firenze` con i fuochi per gonfalone e `filtro` dei luoghi (§ 4.18) |
| 2.9 | 2026-12-23 | Antonio Orfitelli | Mappa: blocco `pisa` con i fuochi per quartiere (§ 4.18) |
| 2.10 | 2026-12-23 | Pasquale Ruotolo | Posizione di San Miniato: migrazione `015` (§ 11.4), correzioni ai punti del Repetti (§ 11.2), test (§ 10.3) |
| 2.11 | 2026-12-24 | Antonio Orfitelli | Tempo massimo delle query (`DB_QUERY_TIMEOUT`), al massimo 10 condizioni sui parenti, rate limit per rete IPv6, avvio bloccato con i segreti di esempio (§ 9) |
| 2.12 | 2026-12-24 | Pasquale Ruotolo | Posizione di 127 luoghi: migrazioni `016` e `017` (§ 11.4), correzioni ai punti del Repetti (§ 11.2), test (§ 10.3) |
| 2.13 | 2026-12-25 | Pasquale Ruotolo | Posizione di 92 luoghi, contado di Pisa e ultimi omonimi: migrazione `018` (§ 11.4), test (§ 10.3) |
| 2.14 | 2026-12-25 | Pasquale Ruotolo | Posizione di 46 luoghi dei contadi di Arezzo, Cortona e Castiglion Fiorentino: migrazione `019` (§ 11.4), correzioni ai punti del Repetti (§ 11.2), test (§ 10.3) |
| 2.15 | 2026-12-25 | Antonio Orfitelli | Posizione di 140 luoghi del contado senza punto o fuori posto: migrazione `020` (§ 11.4), test (§ 10.3) |
| 2.16 | 2026-12-25 | Antonio Orfitelli | Posizione delle otto porte di Prato: migrazione `021` (§ 11.4), test (§ 10.3) |
| 2.17 | 2026-12-26 | Antonio Orfitelli | Posizione di 22 luoghi del contado di Prato: migrazione `022` (§ 11.4), test (§ 10.3) |
| 2.18 | 2026-12-26 | Antonio Orfitelli | Mappa: blocco `pistoia` con i fuochi per quartiere (§ 4.18) |
| 2.19 | 2026-12-26 | Antonio Orfitelli | Tutta la mappa ricontrollata, posizione di 238 luoghi: migrazione `023` (§ 11.4), test (§ 10.3) |
| 2.20 | 2026-12-26 | Antonio Orfitelli | Posizione di 27 luoghi, porte di Firenze e San Miniato: migrazione `024` (§ 11.4), test (§ 10.3) |
| 2.21 | 2026-12-26 | Antonio Orfitelli | Mappa: `bocche` accanto a `fuochi` in ogni totale (§ 4.18) |
| 2.22 | 2026-12-26 | Antonio Orfitelli | Brunellesco, nome tagliato a 10 lettere in tre fuochi: migrazione `025` (§ 8.2), test (§ 10.3) |
| 2.23 | 2026-12-26 | Antonio Orfitelli | Giovanni Antellini, trascritto Rutellini nel fuoco 55915: migrazione `026` (§ 8.3), test (§ 10.3) |
| 2.24 | 2026-12-27 | Pasquale Ruotolo | Test di integrazione anche su TiDB (§ 10.3); `SHARED_STATE=cache` (§ 4.3, § 4.15); parenti nell'ordine della fonte, `N_Parenti`, in scheda ed export; codici originali dei luoghi presi dai fuochi (§ 11.1) |
| 2.25 | 2026-12-27 | Pasquale Ruotolo | `MIGRATE_ON_START` (§ 9); elenco dei fuochi paginato prima dei join |
| 2.26 | 2026-12-27 | Pasquale Ruotolo | Accesso personale della redazione, pannello `/admin` e rotte `/api/admin`, registro `modifiche`, migrazioni `027`–`030` (§ 6.4); rimossi `ADMIN_TOKEN`, `GET`/`PATCH /api/segnalazioni` e `POST /api/filters/cache/invalidate` |
| 2.27 | 2026-12-27 | Pasquale Ruotolo | Rimossi notifiche FormSubmit e link di moderazione, con le loro variabili (§ 6.3, § 9); email obbligatoria, immagine allegata e migrazione `031` (§ 6.1, § 6.3); ogni dato della scheda è segnalabile; correzioni della redazione, `/api/admin/fuochi/:id` (§ 6.6); copie raggruppate nell'elenco (§ 6.4); `/api/admin` fuori da `apiLimiter` (§ 4.3) |
| 2.28 | 2026-12-27 | Pasquale Ruotolo | Elenco delle modifiche, `GET /api/admin/modifiche` (§ 6.6) |
| 2.29 | 2026-12-27 | Pasquale Ruotolo | Ruoli `base` e `admin`, gestione dei redattori (§ 6.4); visite, statistiche, qualità dei dati e stato del sistema (§ 6.7); migrazioni `032`–`036`; `VISITATORI_STIMATI`, `COMMIT_SHA` (§ 9) |
| 2.30 | 2026-12-27 | Pasquale Ruotolo | Eliminazione di chi non ha mai lavorato, comando `riattiva` (§ 6.4) |
| 2.31 | 2026-12-27 | Pasquale Ruotolo | Manifest: guasti dell'Archivio come `502` e `504` (§ 4.12) |
