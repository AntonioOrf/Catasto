# Architecture and data model

🇮🇹 [Italiano](../architettura.md) · 🇬🇧 **English**

| Field | Value |
|---|---|
| Identifier | `CAT-DOC-02` |
| Version | 2.7 |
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

The Italian version of this table is the source of the definitions shown in the portal (hints next to labels and the `/glossario` page, data in `frontend-catasto/src/i18n/glossary.ts`): a change there must be carried over to the glossary file, and vice versa. English equivalents are fixed by the controlled terminology of the [documentation standard](../standard-documentale.md#6-terminologia-controllata--controlled-terminology). The definitions come from the ACRH data codebook (§ 5) and from the codebook of Brown University's Online Catasto; `Fortune_Fuoco` holds the total (the source's `TOTAL` column) and `Imponibile_Fuoco` the total minus the deductions (the `FORTUNE` column), as in Filippo Brunelleschi's household (vol. 79, c. 219): 56 of credit + 1,226 in the Monte = 1,282 of Fortune; 1,282 − 69 of deductions = 1,213 of taxable assets.

**The source and its documents**

| Term | Meaning |
|---|---|
| **Catasto** | The survey of people and property that Florence carried out in its territories between 1427 and 1430 to work out taxes. It took several years, which is why it is written “1427/30”. |
| **Portata (declaration)** | The declaration submitted by the taxpayer. Its shelfmark is not in the source data. We collect it through user reports and publish it once the editors have checked it. |
| **Campione (official register)** | The register in which the officials copied the declarations and worked out the tax. The volume and folio given for each household are those of the campione. |
| **Sommario (summary register)** | A register that sums up the name, taxable assets and number of bocche of each taxpayer. For some places only the sommario is available, and people's ages are unknown. |
| **Catasto officials (Ufficiali)** | The officials in charge of the catasto. In Florence there were three groups: primi, secondi and terzi (first, second and third). The first officials registered the city in 1427. The second added more households in 1428-1429, the third in 1429-1430. |
| **Carta (folio, c.)** | A leaf of the register. The front is the recto (r), the back the verso (v). The portal gives the folio where the household's declaration begins. |
| **Shelfmark (segnatura)** | The address of a document in the archive: fonds, volume and folio. It is written like this: “ASFi, Catasto, 80, c. 12r” (example numbers). |
| **ASFi** | Archivio di Stato di Firenze (State Archives of Florence). |

**The household and its people**

| Term | Meaning |
|---|---|
| **Fuoco (household)** | The taxpayer and the family members registered with them: the unit on which the tax was worked out. It may include people who were away or lived elsewhere. Some households are not families but religious communities, confraternities or estates without heirs. |
| **Head of household** | The person under whose name the household is registered. When there is more than one head, the household carries the name of the first one listed. Long first names and patronymics are often cut to 10 letters in the source data. |
| **Bocca (“mouth”, dependant)** | A dependant of the household, for whom an allowance was due. Each bocca was worth an allowance of 200 florins in Florence and 50 in Pisa. The number of bocche shown in the portal counts every registered member, including the head of household and those the officials did not accept as bocche. |
| **Age** | In completed years: 0 is a child under one. The source uses some codes: 81 means 79 or 81, 91 means 89 or 91, 99 means 99 or over. Ages not declared, or unknown for places known only from the summaries, are shown as missing. |
| **Particularity** | A note in the source about a household or a person. A household may be exempt from tax or have incomplete data. A person may be with a wet nurse, infirm, away from the territory, or struck off because they had recently died or married. |

**Wealth**

| Term | Meaning |
|---|---|
| **Florin (fl.)** | The currency in which all values are given, to the nearest florin. |
| **Fortune** | Everything the household owns, before deductions and not counting the house it lives in. It includes credit, credit in the Monte, land and other real estate, animals and slaves. |
| **Credit** | Private credits and movable goods: cash, merchandise, foodstuffs, investments in trade and workshops. It is included in Fortune. |
| **Credit in the Monte** | The household's credits in the Monte, the public debt of Florence. It is included in Fortune. |
| **Deductions** | Debts and charges the tax officials agreed to take off the household’s wealth. In Florence and Pisa a sum was also taken off for each bocca. It is not counted here: the researchers left it out so that the two cities could be compared with the rest of the territory. |
| **Taxable assets** | The household’s wealth (Fortune) minus the deductions. In Florence and Pisa the sum actually taxed was lower, because the allowance for the bocche still had to be taken off. |
| **House** | States whether the household lives in its own house, rents, or is lodged by someone else. For some owners in Florence and Pisa the campione is missing, and it is not known whether the value of the house was taken off the taxable assets. |
| **Livestock** | The kind of animals the household owns or rents. The source distinguishes cattle, small livestock (sheep, goats, pigs) and draught or pack animals, without saying how many there are. |

**Work and origin**

| Term | Meaning |
|---|---|
| **Occupation** | The occupation of the head of household, when the source gives it. Similar occupations share a single category, such as “innkeeper, host, tavern keeper”. |
| **Arte (guild)** | A trade guild, such as the wool guild (Lana), the silk guild (Seta) or the bankers’ guild (Cambio). |
| **Employment relation** | Explains the link with the occupation given when the head of household does not practise it on their own account. They may work for someone who practises it, have given it up, or be the widow or orphan of someone who practised it. |
| **Immigration** | States whether the head of household comes from another place or lives away from where they are taxed. It also covers outsiders who own property in Florentine territory but live elsewhere. |

**The territory**

| Term | Meaning |
|---|---|
| **Series (territorial)** | The part of the Florentine state where the household is registered, such as the city of Pisa or the contado of Arezzo. In archival science “series” has another meaning, which does not apply here. |
| **Contado (countryside)** | The territory longest subject to Florence, outside the city. The conquered cities had their own too, hence the contado of Pisa and that of Arezzo. |
| **Distretto (district)** | The cities and lands that Florence acquired mostly from the fourteenth century on, outside its contado. |
| **Quarter** | One of the four parts into which Florence and its contado were divided. They are Santo Spirito, Santa Croce, Santa Maria Novella and San Giovanni. In the other territories this field holds the local divisions: the quarters of Pisa, the gates (porte) of Pistoia, the vicariates. |
| **Gonfalone** | A division of the city of Florence. Each quarter had four, sixteen in all. In the portal it is found in the Piviere (Pieve) field. |
| **Piviere (pieve district)** | The territory of a pieve, a church with a baptistery. It brings together several popoli. For the city of Florence this field holds the gonfalone, and outside the Florentine contado often the podesteria. |
| **Popolo (parish)** | The parish, the smallest division of the territory. Where there were no popoli, the field holds comuni, ville or cappelle. For the city of Florence the catasto does not give it. |
| **Vicariato (vicariate)** | A territory entrusted to a vicar (vicario) sent from Florence. |
| **Podesteria** | A territory governed by a podestà on behalf of the Commune of Florence. |
| **Comune (commune)** | A settlement in the contado or the distretto with a political identity of its own. |
| **Villa** | The smallest administrative unit, when it does not match a parish. |
| **Cappella** | In Pisa and Pistoia, the smallest division of the city. |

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
- Codebook of the Online Catasto (city of Florence), Brown University: <https://cds.library.brown.edu/projects/catasto/newsearch/catasto_codebook.html>.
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
| 2.6 | 2026-12-27 | Antonio Orfitelli | Glossary rewritten by theme: 37 entries, "Fortune" and "Deductions" corrected (§ 3.4) |
| 2.7 | 2026-12-27 | Pasquale Ruotolo | Editor roles; statistics tables |
