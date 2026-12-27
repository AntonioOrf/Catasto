# Architettura e modello dati

🇮🇹 **Italiano** · 🇬🇧 [English](en/architecture.md)

| Campo | Valore |
|---|---|
| Identificativo | `CAT-DOC-02` |
| Versione | 2.7 |
| Data | 2026-12-27 |
| Stato | Approvato |
| Classificazione | Pubblico |
| Responsabili | Antonio Orfitelli, Pasquale Ruotolo |
| Lingua | Italiano (testo di riferimento) |
| Traduzione | [Architecture and data model](en/architecture.md) |
| Documenti collegati | [CAT-DOC-00 Standard documentale](standard-documentale.md) · [CAT-DOC-01 Installazione e deployment](guides.md) · [CAT-DOC-03 Backend e API](backend.md) · [CAT-DOC-04 Frontend](frontend.md) · [CAT-DOC-05 Casi d'uso](casi-d-uso.md) · [CAT-DOC-06 Revisione del codice](revisione-codice.md) · [Readme del repository](../readme.md) |

---

## 1. Scopo e destinatari

Il documento è rivolto a sviluppatori, amministratori di sistema e redazione. Descrive come sono collegati i componenti del portale del Catasto fiorentino del 1427/30, come sono organizzati i dati (con la loro provenienza e la loro collocazione nella fonte archivistica) e come il progetto viene distribuito. I dettagli delle API sono in [Backend e API](backend.md), quelli dell'interfaccia in [Frontend](frontend.md), la procedura di installazione in [Installazione e deployment](guides.md).

---

## 2. Vista d'insieme

### 2.1 Componenti e flussi

```mermaid
flowchart LR
    subgraph Client
      B[Browser<br/>React SPA]
    end

    subgraph Server["Server (docker compose)"]
      direction LR
      A["catasto-app<br/>Node 20 / Express :3005 → host :1427<br/>sito statico + API"]
    end

    subgraph Esterni["Servizi esterni"]
      D[("TiDB Cloud :4000 (TLS)<br/>comune a Vercel")]
      I["Portale Archivi Nazionali / ASFi<br/>manifest e immagini IIIF"]
    end

    B -- "HTML, JS, CSS" --> A
    B -- "/api/*" --> A
    A -- "SQL parametrico" --> D
    A -- "manifest.json (cache 24 h)" --> I
    B -- "immagini IIIF (img-src https:)" --> I
```

- Un'unica immagine: lo stesso processo Express serve la build del frontend e l'API. Sito e API hanno la stessa origine, quindi la CSP è `connect-src 'self'` e non ci sono problemi di CORS.
- Il backend scarica dall'Archivio di Stato di Firenze (ASFi) solo il **manifest** del volume; le **immagini** delle carte le carica direttamente il browser dal server IIIF.
- Il database è uno solo, TiDB Cloud, comune al server Docker e a Vercel. Il server espone unicamente la porta 1427, da porre dietro un terminatore TLS.

### 2.2 Monorepo

```mermaid
flowchart TB
    R["catasto-monorepo (npm workspaces)"]
    S["packages/shared<br/>@catasto/shared"]
    FE["frontend-catasto<br/>catasto-frontend"]
    BE["backend-catasto<br/>catasto-backend"]
    R --> S & FE & BE
    S -- "tipi, FIELD_REGISTRY, limiti AST,<br/>parser segnatura (sorgente via alias Vite)" --> FE
    S -- "stesso codice (dist compilata)" --> BE
```

Il pacchetto condiviso garantisce che frontend e backend applichino le stesse regole: un campo aggiunto a `FIELD_REGISTRY` compare nel QueryBuilder e diventa interrogabile dal backend senza altre modifiche.

---

## 3. Modello dati

### 3.1 Provenienza dei dati

I dati seguono i tre livelli di provenienza dello [standard documentale](standard-documentale.md#56-provenienza-e-integrità-del-dato--provenance-and-data-integrity):

| Livello | Dove si trova | Contenuto |
|---|---|---|
| **Dato della fonte** | Dump `init/Catasto.sql`, **non incluso nel repository** | Trascrizione della ricerca Herlihy–Klapisch-Zuber, digitalizzata da ACRH: circa 61.000 fuochi e 270.000 parenti (tabelle `fuochi`, `parenti` e tabelle di lookup) |
| **Dato contribuito** | Tabelle applicative `segnalazioni` e `fuoco_segnature` | Correzioni e segnature della portata proposte dagli utenti; la segnatura è pubblicata solo dopo l'accettazione della redazione |
| **Dato derivato** | Calcolato dal backend | Statistiche, traduzioni dei valori, ordinamenti |

Le tabelle applicative sono create dalle [migrazioni](backend.md#8-migrazioni). Un dato assente nella fonte resta assente: il portale non lo stima né lo ricostruisce.

### 3.2 Collocazione dei dati nella fonte

| Livello ISAD(G) | Nel modello dati |
|---|---|
| Istituto conservatore | Archivio di Stato di Firenze (ASFi) |
| Fondo | Catasto |
| Serie archivistica | *Campioni* (registri ufficiali), a cui si riferiscono `Volume_Fuoco` e `Foglio_Fuoco`; *portate* (dichiarazioni), la cui segnatura sta in `fuoco_segnature` |
| Unità | Volume del campione: `Volume_Fuoco`, collegato a `t_archivio_volumi.volume` per ricavare il `codice_archivio` del manifest IIIF |
| Componente | Carta, recto/verso: `Foglio_Fuoco` |

Le segnature hanno la forma `ASFi, Catasto, <volume>, c. <n><r|v>`; il portale aggiunge in automatico il prefisso `ASFi, Catasto` alle segnature della portata raccolte con le segnalazioni.

> **Attenzione.** La tabella `t_serie` e il campo **Serie** indicano la **serie territoriale** (città, contado, distretto) a cui appartiene il fuoco, non una serie archivistica.

### 3.3 Diagramma entità-relazioni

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
    fuochi ||--o| fuoco_segnature : "segnatura pubblicata"
    fuochi ||--o{ segnalazioni : "id_fuoco (senza FK)"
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
        varchar email "obbligatoria, cancellata 6 mesi dopo la decisione"
        enum stato "nuova | in_esame | accettata | respinta"
        char ip_hash "SHA-256 con salt"
        text nota_interna
        timestamp decisa_at
        timestamp created_at
    }
    segnalazione_immagini {
        int id_segnalazione PK
        mediumblob jpeg "cancellata alla decisione"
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
        enum origine "pannello | migrazione; email solo nelle righe vecchie"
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

I tipi delle colonne del dump sono indicativi (dedotti dalle query); fanno fede quelli di `Catasto.sql`. I valori economici (`Fortune_Fuoco`, `Credito_Fuoco`, `CreditoM_Fuoco`, `Imponibile_Fuoco`, `Deduzioni_Fuoco`) sono in fiorini (fl.), come nei dati di origine, e non vengono convertiti né arrotondati.

### 3.4 Glossario

Questa tabella è la fonte delle definizioni mostrate nel portale (suggerimenti accanto alle etichette e pagina `/glossario`, dati in `frontend-catasto/src/i18n/glossary.ts`): una modifica qui va riportata lì, e viceversa. Gli equivalenti inglesi sono fissati nella terminologia controllata dello [standard documentale](standard-documentale.md#6-terminologia-controllata--controlled-terminology). Le definizioni vengono dal codice dei dati ACRH (§ 5) e dal codebook dell'Online Catasto della Brown University; `Fortune_Fuoco` contiene il totale (colonna `TOTAL` della fonte) e `Imponibile_Fuoco` il totale meno le deduzioni (colonna `FORTUNE`), come nel fuoco di Filippo Brunelleschi (vol. 79, c. 219): 56 di credito + 1.226 ai Monti = 1.282 di Fortune; 1.282 − 69 di deduzioni = 1.213 di imponibile.

**La fonte e i documenti**

| Termine | Significato |
|---|---|
| **Catasto** | Il censimento di persone e beni che Firenze fece nei suoi territori fra il 1427 e il 1430 per calcolare le imposte. Durò più anni, e per questo si scrive «1427/30». |
| **Portata** | Dichiarazione presentata dal contribuente. La sua segnatura non è nei dati di partenza. La raccogliamo con le segnalazioni degli utenti e la pubblichiamo dopo la verifica della redazione. |
| **Campione** | Registro in cui gli ufficiali ricopiavano le dichiarazioni e facevano i calcoli dell'imposta. Il volume e la carta indicati per ogni fuoco sono quelli del campione. |
| **Sommario** | Registro che riassume, per ogni contribuente, il nome, l'imponibile e il numero di bocche. Di alcuni luoghi resta solo il sommario, e l'età delle persone non si conosce. |
| **Ufficiali del catasto** | Gli incaricati del catasto. A Firenze se ne distinguono tre gruppi: primi, secondi e terzi. I primi ufficiali registrarono la città nel 1427. I secondi aggiunsero altri fuochi nel 1428-1429, i terzi nel 1429-1430. |
| **Carta (c.)** | Foglio del registro. La faccia davanti è il recto (r), quella dietro il verso (v). Il portale indica la carta in cui comincia la dichiarazione del fuoco. |
| **Segnatura** | L'indirizzo di un documento in archivio: fondo, volume e carta. Si scrive così: «ASFi, Catasto, 80, c. 12r» (numeri di esempio). |
| **ASFi** | Archivio di Stato di Firenze. |

**Il fuoco e le persone**

| Termine | Significato |
|---|---|
| **Fuoco** | Il contribuente e i familiari registrati con lui: l'unità su cui si calcolava l'imposta. Può comprendere anche chi era assente o viveva altrove. Alcuni fuochi non sono famiglie, ma comunità religiose, confraternite o eredità senza eredi. |
| **Capofamiglia** | La persona a cui è intestato il fuoco. Quando i capifamiglia sono più di uno, il fuoco porta il nome del primo citato. Nomi e patronimici lunghi sono spesso tagliati a 10 lettere già nei dati di partenza. |
| **Bocca** | Persona a carico del fuoco, per la quale spettava una detrazione. Ogni bocca valeva 200 fiorini di detrazione a Firenze e 50 a Pisa. Il numero di bocche mostrato dal portale conta tutti i membri registrati, capofamiglia compreso, anche quelli che gli ufficiali non accettarono come bocche. |
| **Età** | In anni compiuti: 0 è un bambino sotto l'anno. La fonte usa alcuni codici: 81 vale 79 o 81 anni, 91 vale 89 o 91, 99 vale 99 o più. Le età non dichiarate, o ignote nei luoghi noti solo dai sommari, risultano assenti. |
| **Particolarità** | Una nota della fonte su un fuoco o su una persona. Un fuoco può essere esente da imposta o avere dati incompleti. Una persona può essere a balia, inferma, assente dal territorio, oppure cancellata perché morta o sposata da poco. |

**Il patrimonio**

| Termine | Significato |
|---|---|
| **Fiorino (fl.)** | La moneta in cui sono espressi tutti i valori, arrotondati al fiorino. |
| **Fortune** | Tutto ciò che il fuoco possiede, prima delle deduzioni e senza contare la casa in cui abita. Comprende il credito, il credito ai Monti, le terre e gli altri immobili, gli animali e gli schiavi. |
| **Credito** | Crediti verso privati e beni mobili: denaro, merci, derrate, investimenti in commerci e botteghe. È compreso in Fortune. |
| **Credito ai Monti** | Crediti del fuoco verso il Monte, cioè il debito pubblico di Firenze. È compreso in Fortune. |
| **Deduzioni** | Debiti e oneri che il fisco accettava di togliere dal patrimonio. A Firenze e a Pisa si toglieva anche una somma per ogni bocca. Qui non è contata: i ricercatori l'hanno esclusa per poter confrontare le due città con il resto del territorio. |
| **Imponibile** | Il patrimonio del fuoco (Fortune) meno le deduzioni. A Firenze e a Pisa la cifra tassata era più bassa, perché si toglieva ancora la detrazione per le bocche. |
| **Casa** | Dice se il fuoco vive in casa propria, in affitto o ospite di qualcuno. Per alcuni proprietari di Firenze e Pisa manca il campione, e non si sa se il valore della casa sia stato tolto dall'imponibile. |
| **Bestiame** | Il tipo di animali che il fuoco possiede o tiene in affitto. La fonte distingue i bovini, il bestiame minuto (pecore, capre, maiali) e gli animali da tiro o da soma, senza dire quanti sono. |

**Lavoro e provenienza**

| Termine | Significato |
|---|---|
| **Mestiere** | La professione del capofamiglia, quando la fonte la indica. I mestieri vicini stanno in un'unica categoria, come «albergatore, oste, tavernaio». |
| **Arte** | Corporazione di mestiere, come l'arte della Lana, della Seta o del Cambio. |
| **Rapporto di mestiere** | Precisa il legame con il mestiere indicato quando il capofamiglia non lo esercita in proprio. Può lavorare per chi lo esercita, averlo abbandonato, oppure essere la vedova o l'orfano di chi lo esercitava. |
| **Immigrazione** | Dice se il capofamiglia viene da un altro luogo o vive lontano da dove paga le imposte. Comprende anche i forestieri che hanno beni nel territorio fiorentino ma abitano altrove. |

**Il territorio**

| Termine | Significato |
|---|---|
| **Serie (territoriale)** | La parte dello Stato fiorentino in cui è registrato il fuoco, come la città di Pisa o il contado di Arezzo. In archivistica «serie» ha un altro significato, che qui non c'entra. |
| **Contado** | Il territorio soggetto da più tempo a Firenze, fuori dalla città. Anche le città conquistate avevano il proprio: per questo si trovano il contado di Pisa e quello di Arezzo. |
| **Distretto** | Le città e le terre che Firenze acquisì soprattutto dal Trecento, fuori dal suo contado. |
| **Quartiere** | Una delle quattro parti in cui erano divisi Firenze e il suo contado. Sono Santo Spirito, Santa Croce, Santa Maria Novella e San Giovanni. Negli altri territori questo campo contiene le divisioni locali: i quartieri di Pisa, le porte di Pistoia, i vicariati. |
| **Gonfalone** | Divisione della città di Firenze. Ogni quartiere ne aveva quattro, per un totale di sedici. Nel portale si trova nel campo Piviere. |
| **Piviere** | Il territorio di una pieve, cioè di una chiesa con il battistero. Riunisce più popoli. Per la città di Firenze questo campo contiene il gonfalone, e fuori dal contado fiorentino spesso la podesteria. |
| **Popolo** | La parrocchia, la più piccola divisione del territorio. Dove non c'erano popoli, il campo contiene comuni, ville o cappelle. Per la città di Firenze il catasto non lo indica. |
| **Vicariato** | Territorio affidato a un vicario mandato da Firenze. |
| **Podesteria** | Territorio governato da un podestà in nome del Comune di Firenze. |
| **Comune** | Centro abitato del contado o del distretto con una certa individualità politica. |
| **Villa** | La più piccola unità amministrativa, quando non corrisponde a una parrocchia. |
| **Cappella** | A Pisa e a Pistoia, la più piccola divisione della città. |

---

## 4. Distribuzione (deploy)

### 4.1 Pipeline

```mermaid
flowchart LR
    Dev[Push / PR] --> CI["GitHub Actions: CI<br/>npm ci · build · lint · tsc · test"]
    CI -- "push su main, CI verde" --> DK["Docker images<br/>build matrix backend/frontend"]
    DK --> HUB[("Docker Hub<br/>ipavon/catasto1427:latest e :sha")]
    HUB -- "pull (manuale o polling)" --> SRV["Server<br/>docker compose"]
```

### 4.2 Servizi

| Servizio | Immagine | Porta host | Note |
|---|---|---|---|
| `catasto-app` | `ipavon/catasto1427` | `1427` | Database esterno (TiDB); sito statico e API dallo stesso processo |

### 4.3 Sicurezza, in sintesi

- **SQL**: tutti i valori sono parametrizzati; colonne, join e ordinamenti provengono da whitelist.
- **Input**: validazione zod, body JSON max 64 kB (600 kB solo per l'invio di una segnalazione, che può portare un'immagine: deve essere un JPEG), limiti sui valori della ricerca (lunghezza, numero di id, profondità dell'AST).
- **Abuso**: rate limit per IP su tutta l'API, sul manifest e sulle segnalazioni; honeypot nel modulo; IP salvati solo come hash con salt.
- **Moderazione**: due ruoli, `base` e `admin`; un token personale per redattore, revocabile, salvato solo come hash; cookie `HttpOnly; Secure; SameSite=Strict`; ogni decisione resta nel registro `modifiche` con il suo autore.
- **Header**: helmet sul backend, CSP restrittiva e `frame-ancestors 'none'` sul frontend; container con utente non privilegiato.

---

## 5. Riferimenti e fonti

- Herlihy, David, e Christiane Klapisch-Zuber. *Les Toscans et leurs familles. Une étude du catasto florentin de 1427*. Paris: Presses de la Fondation nationale des sciences politiques – Éditions de l'EHESS, 1978.
- Dati digitalizzati: ACRH, <https://journals.openedition.org/acrh/7458> (dump `init/Catasto.sql`).
- Codebook dell'Online Catasto (città di Firenze), Brown University: <https://cds.library.brown.edu/projects/catasto/newsearch/catasto_codebook.html>.
- Immagini: Archivio di Stato di Firenze, Portale Archivi Nazionali, servizio IIIF (manifest e immagini delle carte).

---

## 6. Registro delle modifiche

| Versione | Data | Autore | Descrizione |
|---|---|---|---|
| 1.x | — | — | Versioni precedenti, senza registro |
| 2.0 | 2026-10-29 | Pasquale Ruotolo | Riscrittura secondo CAT-DOC-00 e traduzione inglese |
| 2.1 | 2026-11-01 | Pasquale Ruotolo | Immagine Docker unica (`catasto-app`) al posto di backend e nginx; backend anche come Vercel Function |
| 2.2 | 2026-12-23 | Antonio Orfitelli | Voce «Età» nel glossario |
| 2.3 | 2026-12-27 | Pasquale Ruotolo | Database unico su TiDB, comune a Docker e Vercel (§2.1, §4.2) |
| 2.4 | 2026-12-27 | Pasquale Ruotolo | Accesso personale della redazione e registro delle modifiche (tabelle `redattori` e `modifiche`) |
| 2.5 | 2026-12-27 | Pasquale Ruotolo | Tolto l'inoltro email delle segnalazioni (§2.1, §4.3); tabella `segnalazione_immagini` |
| 2.6 | 2026-12-27 | Antonio Orfitelli | Glossario rifatto per tema: 37 voci, corrette «Fortune» e «Deduzioni» (§ 3.4) |
| 2.7 | 2026-12-27 | Pasquale Ruotolo | Ruoli dei redattori; tabelle delle statistiche |
