# Architecture and data model

🇮🇹 [Italiano](../architettura.md) · 🇬🇧 **English**

| Field | Value |
|---|---|
| Identifier | `CAT-DOC-02` |
| Version | 2.6 |
| Date | 2026-12-27 |
| Status | Approved |
| Classification | Public |
| Owners | Antonio Orfitelli, Pasquale Ruotolo |
| Language | English (translation; the Italian text prevails) |
| Reference text | [Architettura e modello dati](../architettura.md) |
| Related documents | [CAT-DOC-00 Documentation standard](../standard-documentale.md) · [CAT-DOC-01 Installation and deployment](installation.md) · [CAT-DOC-03 Backend and API](backend.md) · [CAT-DOC-04 Frontend](frontend.md) · [CAT-DOC-05 Use cases](use-cases.md) · [CAT-DOC-06 Code review](code-review.md) · [Repository readme](../../README.en.md) |

---

## 1. Purpose and audience

This document is for developers, system administrators and the editorial team. It describes how the components of the Florentine Catasto of 1427/30 portal are connected, how the data are organised (with their provenance and their place in the archival source) and how the project is deployed. API details are in [Backend and API](backend.md), interface details in [Frontend](frontend.md), and the installation procedure in [Installation and deployment](installation.md).

---

## 2. Overview

### 2.1 Components and flows

```mermaid
flowchart LR
    subgraph Client
      B[Browser<br/>React SPA]
    end

    subgraph Server["Server (docker compose)"]
      direction LR
      A["catasto-app<br/>Node 20 / Express :3005 → host :1427<br/>static site + API"]
    end

    subgraph External["External services"]
      D[("TiDB Cloud :4000 (TLS)<br/>shared with Vercel")]
      I["Portale Archivi Nazionali / ASFi<br/>IIIF manifests and images"]
    end

    B -- "HTML, JS, CSS" --> A
    B -- "/api/*" --> A
    A -- "parameterised SQL" --> D
    A -- "manifest.json (24 h cache)" --> I
    B -- "IIIF images (img-src https:)" --> I
```

- A single image: the same Express process serves the frontend build and the API. Site and API share the same origin, so the CSP is `connect-src 'self'` and there are no CORS issues.
- The backend downloads only the volume **manifest** from the Archivio di Stato di Firenze (ASFi, the State Archive of Florence); the browser loads the folio **images** directly from the IIIF server.
- There is a single database, TiDB Cloud, shared by the Docker server and Vercel. The server exposes only port 1427, to be placed behind a TLS terminator.

### 2.2 Monorepo

```mermaid
flowchart TB
    R["catasto-monorepo (npm workspaces)"]
    S["packages/shared<br/>@catasto/shared"]
    FE["frontend-catasto<br/>catasto-frontend"]
    BE["backend-catasto<br/>catasto-backend"]
    R --> S & FE & BE
    S -- "types, FIELD_REGISTRY, AST limits,<br/>shelfmark parser (source via Vite alias)" --> FE
    S -- "same code (compiled dist)" --> BE
```

The shared package ensures that frontend and backend apply the same rules: a field added to `FIELD_REGISTRY` appears in the QueryBuilder and becomes queryable by the backend with no other change.

---

## 3. Data model

### 3.1 Data provenance

The data follow the three provenance levels of the [documentation standard](../standard-documentale.md#56-provenienza-e-integrità-del-dato--provenance-and-data-integrity):

| Level | Where it lives | Content |
|---|---|---|
| **Source datum** | Dump `init/Catasto.sql`, **not included in the repository** | Transcription from the Herlihy–Klapisch-Zuber research, digitised by ACRH: about 61,000 *fuochi* (households) and 270,000 family members (tables `fuochi`, `parenti` and lookup tables) |
| **Contributed datum** | Application tables `segnalazioni` and `fuoco_segnature` | Corrections and *portata* (declaration) shelfmarks proposed by users; a shelfmark is published only after acceptance by the editors |
| **Derived datum** | Computed by the backend | Statistics, value translations, orderings |

The application tables are created by the [migrations](backend.md#8-migrations). A datum missing from the source stays missing: the portal neither estimates nor reconstructs it.

### 3.2 Placing the data in the source

| ISAD(G) level | In the data model |
|---|---|
| Repository | Archivio di Stato di Firenze (ASFi) |
| Fonds | Catasto |
| Archival series | *Campioni* (official registers), to which `Volume_Fuoco` and `Foglio_Fuoco` refer; *portate* (declarations), whose shelfmark is stored in `fuoco_segnature` |
| File | Volume of the *campione*: `Volume_Fuoco`, joined to `t_archivio_volumi.volume` to obtain the `codice_archivio` of the IIIF manifest |
| Item | Folio, recto/verso: `Foglio_Fuoco` |

Shelfmarks take the form `ASFi, Catasto, <volume>, c. <n><r|v>`; the portal automatically adds the prefix `ASFi, Catasto` to the *portata* shelfmarks collected through user reports.

> **Note.** The `t_serie` table and the **Serie** field denote the **territorial series** (city, *contado*, district) to which the household belongs, not an archival series.

### 3.3 Entity-relationship diagram

```mermaid
erDiagram
    fuochi ||--o{ parenti : "ID_Fuochi = ID_FUOCO"
    fuochi }o--o| mestieri : Mestiere_Fuoco
    fuochi }o--o| casa : Casa_Fuoco
    fuochi }o--o| bestiame : Bestiame_Fuoco
    fuochi }o--o| immigrazione : Immigrazione_Fuoco
    fuochi }o--o| rapporto_mestiere : RapportoMestiere_Fuoco
    fuochi }o--o| particolarita_fuoco : Particolarita_Fuoco
    fuochi }o--o| t_struttura_catastale : id_registrazione
    t_struttura_catastale }o--o| t_serie : id_serie
    t_struttura_catastale }o--o| t_quartieri : id_quartiere
    t_struttura_catastale }o--o| t_pivieri : id_piviere
    t_struttura_catastale }o--o| t_popoli : id_popolo
    fuochi }o--o| t_archivio_volumi : "Volume_Fuoco = volume"
    parenti }o--o| rapporti_parentela : Parentela
    parenti }o--o| sesso_parenti : Sesso
    parenti }o--o| statocivile_parenti : StatoCivile
    parenti }o--o| particolarita_parenti : Particolarita
    fuochi ||--o| fuoco_segnature : "published shelfmark"
    fuochi ||--o{ segnalazioni : "id_fuoco (no FK)"
    segnalazioni ||--o| fuoco_segnature : id_segnalazione

    fuochi {
        int ID_Fuochi PK
        varchar Nome_Fuoco
        decimal Fortune_Fuoco
        decimal Credito_Fuoco
        decimal CreditoM_Fuoco
        decimal Imponibile_Fuoco
        decimal Deduzioni_Fuoco
        varchar Volume_Fuoco
        varchar Foglio_Fuoco
        int id_registrazione FK
    }
    parenti {
        int ID_FUOCO FK
        int Eta
        int Parentela FK
        int Sesso FK
        int StatoCivile FK
        int Particolarita FK
    }
    t_archivio_volumi {
        varchar volume
        varchar codice_archivio
    }
    segnalazioni {
        int id PK
        int id_fuoco
        enum tipo "dato_errato | segnatura | altro"
        varchar campo
        varchar valore_attuale
        varchar valore_proposto
        text note
        varchar email "mandatory, deleted 6 months after the decision"
        enum stato "nuova | in_esame | accettata | respinta"
        char ip_hash "salted SHA-256"
        text nota_interna
        timestamp decisa_at
        timestamp created_at
    }
    segnalazione_immagini {
        int id_segnalazione PK
        mediumblob jpeg "deleted at the decision"
    }
    redattori {
        int id PK
        varchar nome
        char token_hash "SHA-256"
        tinyint attivo
        enum ruolo "base | admin"
        timestamp ultimo_accesso
    }
    statistiche_giorno {
        date giorno PK
        varchar evento PK
        varchar valore PK
        int totale
    }
    modifiche {
        int id PK
        enum entita "segnalazione | fuoco | parente | luogo | redattore"
        varchar chiave
        varchar campo
        text valore_prima
        text valore_dopo
        enum origine "pannello | migrazione; email only in old rows"
        int id_segnalazione
        int id_redattore
        timestamp created_at
    }
    fuoco_segnature {
        int id_fuoco PK
        varchar segnatura
        int id_segnalazione
        timestamp updated_at
    }
```

The dump column types are indicative (inferred from the queries); those in `Catasto.sql` are authoritative. Economic values (`Fortune_Fuoco`, `Credito_Fuoco`, `CreditoM_Fuoco`, `Imponibile_Fuoco`, `Deduzioni_Fuoco`) are in florins (fl.), as in the source data, and are neither converted nor rounded.

### 3.4 Glossary

The Italian version of this table is the source of the definitions shown in the portal (hints next to labels and the `/glossario` page, data in `frontend-catasto/src/i18n/glossary.ts`): a change there must be carried over to the glossary file, and vice versa. English equivalents are fixed by the controlled terminology of the [documentation standard](../standard-documentale.md#6-terminologia-controllata--controlled-terminology).

| Term | Meaning |
|---|---|
| ***Fuoco*** (household) | Registered family unit: the unit of the *catasto*, entered under the head of household |
| ***Portata*** (declaration) | Declaration submitted by the taxpayer; its shelfmark is not in the ACRH data and is collected through user reports |
| ***Campione*** (official register) | Official register compiled by the *catasto* officials: `Volume_Fuoco` / `Foglio_Fuoco` refer to it |
| **Folio (c.)** | Leaf of the register, with recto (`r`) and verso (`v`) |
| ***Fortune*** (property) **/ Credit / Credit in the Monte** | Components of wealth in florins (assets, private credits, credits on the public debt) |
| **Deductions** | Allowances (dependent *bocche*, i.e. dependants; debts; dwelling) |
| **Taxable assets** | Resulting tax base |
| **Age** | In completed years: 0 is a child under one. In the source 81 means 79 or 81, 91 means 89 or 91, 99 means 99 or over ([Backend](backend.md), § 8.1) |
| **Territorial series** (*Serie*) | City, *contado* or district |
| **Quarter / *Gonfalone*** | Urban subdivision of Florence (Santo Spirito, Santa Croce, Santa Maria Novella, San Giovanni) |
| ***Piviere*** (pieve district) **/ *Popolo*** (parish) | Ecclesiastical districts used as territorial units |
| **ASFi** | Archivio di Stato di Firenze (State Archive of Florence) |

---

## 4. Deployment

### 4.1 Pipeline

```mermaid
flowchart LR
    Dev[Push / PR] --> CI["GitHub Actions: CI<br/>npm ci · build · lint · tsc · test"]
    CI -- "push to main, CI green" --> DK["Docker images<br/>backend/frontend build matrix"]
    DK --> HUB[("Docker Hub<br/>ipavon/catasto1427:latest and :sha")]
    HUB -- "pull (manual or polling)" --> SRV["Server<br/>docker compose"]
```

### 4.2 Services

| Service | Image | Host port | Notes |
|---|---|---|---|
| `catasto-app` | `ipavon/catasto1427` | `1427` | External database (TiDB); static site and API from the same process |

### 4.3 Security at a glance

- **SQL**: all values are parameterised; columns, joins and orderings come from whitelists.
- **Input**: zod validation, JSON body max 64 kB (600 kB only for submitting a user report, which may carry an image: it must be a JPEG), limits on search values (length, number of ids, AST depth).
- **Abuse**: per-IP rate limits on the whole API, on the manifest and on user reports; honeypot in the form; IPs stored only as salted hashes.
- **Moderation**: two roles, `base` and `admin`; one personal token per editor, revocable, stored only as a hash; `HttpOnly; Secure; SameSite=Strict` cookie; each decision stays in the `modifiche` log with its author.
- **Headers**: helmet on the backend, restrictive CSP and `frame-ancestors 'none'` on the frontend; containers run as an unprivileged user.

---

## 5. References and sources

- Herlihy, David, and Christiane Klapisch-Zuber. *Les Toscans et leurs familles. Une étude du catasto florentin de 1427*. Paris: Presses de la Fondation nationale des sciences politiques – Éditions de l'EHESS, 1978.
- Digitised data: ACRH, <https://journals.openedition.org/acrh/7458> (dump `init/Catasto.sql`).
- Images: Archivio di Stato di Firenze, Portale Archivi Nazionali, IIIF service (manifests and folio images).

---

## 6. Change log

| Version | Date | Author | Description |
|---|---|---|---|
| 1.x | — | — | Earlier versions, no change log |
| 2.0 | 2026-10-29 | Pasquale Ruotolo | Rewritten according to CAT-DOC-00; English translation |
| 2.1 | 2026-11-01 | Pasquale Ruotolo | Single Docker image (`catasto-app`) replacing backend and nginx; backend also as a Vercel Function |
| 2.2 | 2026-12-23 | Antonio Orfitelli | "Age" entry in the glossary |
| 2.3 | 2026-12-27 | Pasquale Ruotolo | Single TiDB database, shared by Docker and Vercel (§2.1, §4.2) |
| 2.4 | 2026-12-27 | Pasquale Ruotolo | Personal access for the editors and change log (tables `redattori` and `modifiche`) |
| 2.5 | 2026-12-27 | Pasquale Ruotolo | Email forwarding of user reports removed (§2.1, §4.3); `segnalazione_immagini` table |
| 2.6 | 2026-12-27 | Pasquale Ruotolo | Editor roles; statistics tables |
