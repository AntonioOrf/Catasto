# Casi d'uso

🇮🇹 **Italiano** · 🇬🇧 [English](en/use-cases.md)

| Campo | Valore |
|---|---|
| Identificativo | `CAT-DOC-05` |
| Versione | 2.3 |
| Data | 2026-12-27 |
| Stato | Approvato |
| Classificazione | Pubblico |
| Responsabili | Antonio Orfitelli, Pasquale Ruotolo |
| Lingua | Italiano (testo di riferimento) |
| Traduzione | [Use cases](en/use-cases.md) |
| Documenti collegati | [CAT-DOC-00 Standard documentale](standard-documentale.md) · [CAT-DOC-01 Installazione e deployment](guides.md) · [CAT-DOC-02 Architettura e modello dati](architettura.md) · [CAT-DOC-03 Backend e API](backend.md) · [CAT-DOC-04 Frontend](frontend.md) · [CAT-DOC-06 Revisione del codice](revisione-codice.md) · [Readme del repository](../readme.md) |

---

## 1. Scopo e destinatari

Il documento è rivolto a redazione, sviluppatori, amministratori di sistema e a chi progetta l'interfaccia. Descrive scenari reali di utilizzo del portale del Catasto fiorentino del 1427/30, dal punto di vista di chi lo usa e di cosa succede nel sistema. Ogni caso indica attori, precondizioni, flusso principale, varianti e chiamate API coinvolte. I dettagli delle API sono in [Backend e API](backend.md), quelli dell'interfaccia in [Frontend](frontend.md).

> Nomi, id, segnature e valori negli esempi sono **illustrativi**: servono a mostrare il formato, non riportano dati del catasto.

**Convenzioni.** Nei casi d'uso "Serie" (città, contado, distretto) indica sempre la **serie territoriale**, cioè una ripartizione dei fuochi nel modello dati, non una serie archivistica (vedi [Standard documentale, §5.2](standard-documentale.md#52-livelli-di-descrizione--levels-of-description)). Volume e carta corrispondono ai livelli ISAD(G) *unità* e *componente* del fondo Catasto dell'Archivio di Stato di Firenze (ASFi). I valori economici sono in fiorini (fl.), come nei dati di origine.

---

## 2. Quadro d'insieme

### 2.1 Indice dei casi d'uso

| # | Caso d'uso | Attore principale |
|---|---|---|
| [UC-1](#3-uc-1--trovare-un-capofamiglia-e-verificarlo-sulla-carta) | Trovare un capofamiglia e verificarlo sulla carta | Studioso |
| [UC-2](#4-uc-2--esplorare-un-quartiere-per-ricchezza) | Esplorare un quartiere per ricchezza | Studente |
| [UC-3](#5-uc-3--costruire-salvare-e-condividere-una-query-composta) | Costruire, salvare e condividere una query composta | Demografo |
| [UC-4](#6-uc-4--contribuire-la-segnatura-della-portata) | Contribuire la segnatura della portata | Utente anonimo |
| [UC-5](#7-uc-5--moderare-una-segnalazione-dallemail) | Moderare una segnalazione dall'email | Redazione |
| [UC-6](#8-uc-6--segnalare-e-correggere-un-dato-errato) | Segnalare e correggere un dato errato | Utente + Redazione |
| [UC-7](#9-uc-7--estrarre-dati-via-api-per-unanalisi) | Estrarre dati via API per un'analisi | Ricercatore (script) |
| [UC-8](#10-uc-8--installare-e-aggiornare-il-portale) | Installare e aggiornare il portale | Amministratore di sistema |

### 2.2 Diagramma dei casi d'uso

```mermaid
flowchart LR
    subgraph Attori[" "]
      direction TB
      S((Studioso))
      ST((Studente))
      DM((Demografo))
      U((Utente anonimo))
      R((Redazione))
      RS((Script di ricerca))
      AD((Amministratore))
    end

    subgraph Portale["Catasto 1427"]
      direction TB
      UC1([UC-1 Trovare un capofamiglia<br/>e verificarlo sulla carta])
      UC2([UC-2 Esplorare un quartiere])
      UC3([UC-3 Query composta,<br/>salvata e condivisa])
      UC4([UC-4 Contribuire la segnatura])
      UC6([UC-6 Segnalare un dato errato])
      UC5([UC-5 Moderare dall'email])
      UC7([UC-7 Estrarre dati via API])
      UC8([UC-8 Installare e aggiornare])
      V([Aprire il visore IIIF])
    end

    subgraph Esterni["Servizi esterni"]
      direction TB
      ICAR[[Portale Archivi Nazionali]]
      FS[[FormSubmit]]
    end

    S --> UC1
    ST --> UC2
    DM --> UC3
    U --> UC4
    U --> UC6
    R --> UC5
    R --> UC6
    RS --> UC7
    AD --> UC8
    UC1 -. include .-> V
    UC4 -. estende .-> V
    UC5 -. abilita .-> V
    V --- ICAR
    UC5 --- FS
```

---

## 3. UC-1 — Trovare un capofamiglia e verificarlo sulla carta

**Attore**: studioso · **Obiettivo**: trovare il fuoco di una persona nota da un'altra fonte e controllare la trascrizione sulla carta originale del campione.

**Precondizioni**: il volume del campione è digitalizzato (compare `codice_archivio`).

**Flusso principale**

1. Nella casella **Cerca Persona** scrive `nuto di nardo`.
2. Dopo 350 ms il frontend chiama `GET /api/catasto?q_persona=nuto di nardo&sort_by=nome&order=ASC&page=1&limit=50`; il backend scarta "di" (nel database nome e patronimico sono un unico campo, "NUTO NARDO") e cerca i fuochi il cui nome contiene sia *nuto* sia *nardo*, in qualunque ordine.
3. La tabella mostra i risultati; l'indice laterale mostra lo stesso elenco.
4. Lo studioso apre la riga: vede i dati economici e, caricata con `GET /api/parenti/:id`, la composizione familiare.
5. Clicca **Campione — Vol. 81 c. 245** (unità: volume 81 del campione; componente: carta 245): il visore chiama `GET /api/catasto/manifest/:id`, individua la carta 245 e mostra le 4 carte che partono da lì.
6. Confronta la carta con i dati trascritti (dato della fonte), ingrandendo con la rotella o col pinch.

**Varianti**

- *5a. Volume digitalizzato in due parti* (es. vol. 125): il visore sceglie la parte in base alla carta.
- *5b. Carta non individuata*: il visore apre la prima carta del volume e lo segnala; resta il link **Sito originale**.
- *5c. Archivio non raggiungibile*: il backend risponde 502, il visore mostra un messaggio d'errore.
- *6a. La trascrizione non corrisponde*: prosegue con [UC-6](#8-uc-6--segnalare-e-correggere-un-dato-errato).

```mermaid
sequenceDiagram
    autonumber
    actor S as Studioso
    participant FE as Frontend
    participant API as Backend
    participant DB as MySQL
    participant IC as Archivi Nazionali

    S->>FE: digita "nuto di nardo"
    Note over FE: debounce 350 ms
    par tabella
        FE->>API: GET /api/catasto?q_persona=…&limit=50
        API->>DB: COUNT + SELECT (LIKE %nuto% AND LIKE %nardo%)
        API-->>FE: { data, pagination }
    and indice
        FE->>API: GET /api/catasto/sidebar?q_persona=…&limit=1000
        API-->>FE: [ {id, nome, mestiere} ]
    end
    S->>FE: apre la riga
    FE->>API: GET /api/parenti/1234
    API-->>FE: [ {eta, parentela_desc, …} ]
    S->>FE: clic "Campione Vol. 81 c. 245"
    FE->>API: GET /api/catasto/manifest/<codice>
    alt in cache (24 h)
        API-->>FE: [ {label, image} ]
    else prima richiesta
        API->>IC: manifest.json
        IC-->>API: manifest IIIF
        API-->>FE: [ {label, image} ]
    end
    FE->>IC: immagini /full/1600,/0/default.jpg
    FE-->>S: carta 245 e le 3 successive
```

---

## 4. UC-2 — Esplorare un quartiere per ricchezza

**Attore**: studente · **Obiettivo**: vedere chi erano i fuochi più ricchi di un quartiere e di che mestiere.

**Flusso principale**

1. Apre **Altri filtri** e sceglie **Serie = Città** (serie territoriale), poi **Quartiere = San Giovanni** (le opzioni dei livelli inferiori si restringono con `GET /api/filters?serie=…`).
2. Imposta **Fortune min = 1000** (fiorini).
3. Clicca l'intestazione **Dati sintetici** due volte per ordinare per fortune decrescenti.
4. Il frontend chiama `GET /api/catasto?serie=1&quartiere=3,7&fortune_min=1000&sort_by=fortune&order=DESC&page=1&limit=50`.
5. Scorre le pagine con la paginazione o salta a una pagina precisa.
6. Per capire i termini (fortune, imponibile, piviere) consulta la pagina **Informazioni** o il [glossario](architettura.md#34-glossario).

**Varianti**

- *1a. Nessun risultato*: la tabella propone **Azzera i filtri**.
- *4a. Il quartiere unisce più partizioni* (`San Giovanni (I)` e `(II)`): l'id `"3,7"` viene espanso in `IN (3, 7)`.

```mermaid
flowchart TD
    A[Serie = Città] -->|GET /api/filters?serie=1| B[Quartieri della Città]
    B --> C[Quartiere = San Giovanni<br/>id 3,7]
    C -->|GET /api/filters?serie=1&quartiere=3,7| D[Pivieri e popoli ristretti]
    C --> E[Fortune min 1000]
    E --> F[Ordina per fortune DESC]
    F --> G["GET /api/catasto?serie=1&quartiere=3,7&fortune_min=1000&sort_by=fortune&order=DESC"]
    G --> H[Tabella + indice]
```

---

## 5. UC-3 — Costruire, salvare e condividere una query composta

**Attore**: demografo · **Obiettivo**: individuare i fuochi di artigiani della lana che hanno almeno un parente oltre i 60 anni, escludendo i nuclei immigrati, e condividere la ricerca con un collega.

**Flusso principale**

1. Attiva **Ricerca avanzata** (i filtri semplici vengono sospesi).
2. Gruppo radice **Tutte**:
   - `Mestiere` **è uno fra** *Lanaiolo*, *Tessitore*;
   - `Età parente` **maggiore di** 60;
   - `Immigrazione` **è vuoto**.
3. Aggiunge un **gruppo** *Almeno una* con `Fortune` **tra** 100 e 2000 oppure `Casa` **è uguale a** *Propria*.
4. Controlla l'anteprima: *Mostra i fuochi dove Mestiere è uno fra "Lanaiolo", "Tessitore" e Età parente maggiore di 60 e Immigrazione è vuoto e (Fortune tra 100 e 2000 oppure Casa è uguale a "Propria")*.
5. Il frontend invia `POST /api/catasto/query` (vedi corpo sotto).
6. Scrive il nome *Lanaioli anziani* e clicca **Salva filtro**: la query resta in `localStorage` su questo dispositivo.
7. Clicca **Condividi link** e incolla l'URL (`…/#q=eyJraW5kIjoi…`) in un'email.
8. Il collega apre il link: il portale entra in ricerca avanzata con la stessa query e rimuove il frammento dall'indirizzo.

```json
{
  "ast": {
    "kind": "group", "op": "AND", "children": [
      { "kind": "condition", "field": "mestiere",     "operator": "in",       "value": ["12", "57"] },
      { "kind": "condition", "field": "eta_parente",  "operator": "gt",       "value": 60 },
      { "kind": "condition", "field": "immigrazione", "operator": "is_empty" },
      { "kind": "group", "op": "OR", "children": [
        { "kind": "condition", "field": "fortune", "operator": "between", "value": [100, 2000] },
        { "kind": "condition", "field": "casa",    "operator": "eq",      "value": "1" }
      ]}
    ]
  },
  "view": "table", "page": 1, "limit": 50, "sort_by": "nome", "order": "ASC"
}
```

Gli id delle voci (mestiere, casa…) sono quelli restituiti da `GET /api/filters`; l'interfaccia li invia come stringhe, l'API accetta anche numeri.

**Varianti**

- *2a. Condizione incompleta* (valore non ancora scelto): viene esclusa automaticamente dalla query finché non è completa.
- *3a. Oltre 5 livelli di annidamento*: il pulsante **+ Gruppo** si disattiva. Una query con più di 50 condizioni, o più di 10 sui parenti, viene rifiutata dal backend con `400`.
- *3b. Condizione geografica*: `Quartiere` **è uguale a** *San Giovanni* comprende tutte le partizioni omonime (`San Giovanni (I)` e `(II)`), come nella ricerca semplice.
- *7a. Link oltre 2000 caratteri*: il portale avvisa che la query è troppo lunga da condividere; resta possibile salvarla.

```mermaid
sequenceDiagram
    autonumber
    actor D as Demografo
    participant QB as QueryBuilder
    participant LS as localStorage
    participant API as Backend
    actor C as Collega

    D->>QB: costruisce gruppi e condizioni
    QB->>QB: pruneAst (toglie condizioni incomplete)
    QB->>API: POST /api/catasto/query { ast, view: table }
    API->>API: zod + limiti (profondità 5, 50 condizioni, 10 sui parenti)
    API-->>QB: { data, pagination }
    D->>QB: Salva filtro "Lanaioli anziani"
    QB->>LS: catasto.savedQueries.v1
    D->>QB: Condividi link
    QB-->>D: https://…/#q=<base64url(AST)>
    D-->>C: invia il link
    C->>QB: apre il link
    QB->>QB: decodeAst, modalità avanzata, rimuove #q
    QB->>API: POST /api/catasto/query
```

---

## 6. UC-4 — Contribuire la segnatura della portata

**Attore**: utente anonimo (spesso uno studioso che ha consultato la portata in archivio) · **Obiettivo**: far sapere dove si trova la portata (dichiarazione del contribuente) di un fuoco.

**Precondizioni**: la scheda del fuoco non ha ancora una portata pubblicata.

**Provenienza**: la segnatura proposta è un **dato contribuito**; non è pubblicata, né citata come certa, finché la redazione non l'ha verificata ([UC-5](#7-uc-5--moderare-una-segnalazione-dallemail)).

**Flusso principale**

1. Nella riga aperta clicca **Segnatura della portata non nota — contribuisci** (oppure **Segnala segnatura** nel visore).
2. Il modulo si apre sul tipo **Segnatura della portata**, con il prefisso `ASFi, Catasto` già indicato.
3. Scrive `81, c. 245r`, facoltativamente una nota e la propria email.
4. Invia: `POST /api/segnalazioni` con `{"id_fuoco":1234,"tipo":"segnatura","valore_proposto":"ASFi, Catasto 81, c. 245r",…}`.
5. Il backend verifica che il fuoco esista, salva la segnalazione come `nuova` (IP solo come hash) e risponde `201`.
6. L'utente vede la conferma: la segnatura sarà pubblicata dopo la verifica della redazione.
7. In background parte la notifica alla redazione ([UC-5](#7-uc-5--moderare-una-segnalazione-dallemail)).

> Il valore `ASFi, Catasto 81, c. 245r` è la forma che il portale memorizza e mostra. Nelle citazioni della documentazione si usa la forma normalizzata dello [standard (§5.3)](standard-documentale.md#53-segnature--shelfmarks): `ASFi, Catasto, 81, c. 245r`.

**Varianti**

- *3a. Fondo diverso dal Catasto*: spunta "altro fondo" e scrive la segnatura completa.
- *4a. Più di 5 invii in un'ora dallo stesso IP*: `429 Troppe segnalazioni inviate`.
- *4b. Bot che compila il campo nascosto*: risposta `201` con `id: null`, nulla viene salvato.

---

## 7. UC-5 — Moderare una segnalazione dall'email

**Attore**: redazione · **Obiettivo**: accettare o respingere una segnalazione senza accedere a un pannello.

**Precondizioni**: `FORMSUBMIT_EMAIL` e `MODERAZIONE_SECRET` configurati; form FormSubmit attivato.

**Flusso principale**

1. Arriva l'email "Segnalazione #57" con tipo, fuoco (nome, volume, carta, località), valore proposto, note, email del segnalatore (impostata come *reply-to*) e due link: **Accetta** e **Respingi**.
2. La redattrice clicca **Accetta**: si apre una pagina di conferma con i dati della proposta. **Nulla è ancora cambiato.**
3. Verifica la segnatura (ad esempio sulla carta nel visore) e preme **Accetta la segnatura**.
4. Il backend verifica il token (firma, azione, scadenza), blocca la riga, porta lo stato a `accettata` e pubblica la segnatura in `fuoco_segnature`.
5. Da questo momento la scheda del fuoco mostra **Portata — ASFi, Catasto 81, c. 245r**; se quel volume è digitalizzato, il riquadro apre il visore sulla carta della portata.

**Varianti**

- *2a. Link scaduto* (oltre 14 giorni): `410`; si decide dal pannello `/admin`.
- *2b. Segnalazione già decisa* (ad esempio da un'altra redattrice): la pagina lo dice e non mostra il pulsante; un POST risponde `409`.
- *3a. Respingi*: stato `respinta`, nessuna pubblicazione.
- *4a. Tipo `dato_errato` o `altro`*: cambia solo lo stato; la correzione va fatta sul dato ([UC-6](#8-uc-6--segnalare-e-correggere-un-dato-errato)).

```mermaid
sequenceDiagram
    autonumber
    participant API as Backend
    participant FS as FormSubmit
    actor R as Redattrice
    participant DB as MySQL
    actor U as Visitatore

    API--)FS: segnalazione #57 + link firmati (14 giorni)
    FS--)R: email
    R->>API: GET /api/segnalazioni/moderazione?t=57.accettata.<exp>.<hmac>
    API->>API: verify(token)
    API->>DB: SELECT segnalazione 57
    API-->>R: pagina di conferma (nessuna modifica)
    R->>API: POST /api/segnalazioni/moderazione (t=…)
    API->>API: verify(token)
    API->>DB: BEGIN · SELECT … FOR UPDATE
    alt stato nuova / in_esame
        API->>DB: UPDATE stato = accettata
        API->>DB: UPSERT fuoco_segnature
        API->>DB: COMMIT
        API-->>R: "Segnatura accettata e pubblicata"
    else già decisa
        API->>DB: ROLLBACK
        API-->>R: 409
    end
    U->>API: GET /api/catasto?…
    API-->>U: segnatura_portata + codice_archivio_portata
```

---

## 8. UC-6 — Segnalare e correggere un dato errato

**Attori**: utente, redazione · **Obiettivo**: correggere una trascrizione (dato della fonte) che non corrisponde alla carta.

**Flusso principale**

1. Confrontando la carta ([UC-1](#3-uc-1--trovare-un-capofamiglia-e-verificarlo-sulla-carta)), l'utente nota che l'imponibile trascritto è 120 ma sulla carta si legge 210.
2. Clicca **Segnala un errore**, sceglie **Campo errato = Imponibile**; il modulo mostra il valore pubblicato (120) e l'utente scrive **Valore corretto = 210**, con una nota che cita la carta.
3. `POST /api/segnalazioni` con `{"tipo":"dato_errato","campo":"imponibile","valore_attuale":"120","valore_proposto":"210",…}` → `201`.
4. La redazione riceve l'email, apre la segnalazione nel pannello `/admin` e la mette in esame. Il pannello mostra il valore pubblicato adesso, quello proposto e la carta del campione.
5. Verificata la carta, corregge il dato nel database (operazione manuale) e porta la segnalazione ad `accettata`.

**Varianti**

- *4a. Più segnalazioni uguali*: l'elenco le conta e una sola decisione le chiude tutte.
- *4b. Un'altra persona ha già deciso*: il pannello lo dice e non sovrascrive.
- *5a. La proposta è sbagliata*: stato `respinta`; se l'utente ha lasciato l'email, la redazione può rispondergli direttamente (reply-to).

```mermaid
stateDiagram-v2
    [*] --> nuova: utente invia
    nuova --> in_esame: redazione prende in carico
    in_esame --> accettata: dato corretto a mano nel DB
    in_esame --> respinta: proposta non confermata dalla carta
    nuova --> respinta: spam / duplicato
```

---

## 9. UC-7 — Estrarre dati via API per un'analisi

**Attore**: ricercatore con uno script · **Obiettivo**: scaricare tutti i fuochi che rispondono a un criterio per elaborarli altrove.

### 9.1 Via breve: l'export

Un'unica richiesta restituisce tutte le righe della ricerca in CSV (UTF-8 con BOM) o XLSX, con la stessa query e lo stesso ordine della tabella:

```bash
# Tutti i fuochi con imponibile >= 500, ordinati per imponibile, in CSV
curl -s -X POST "https://catasto.example.org/api/catasto/query/export" \
  -H 'Content-Type: application/json' -o fuochi.csv \
  -d '{"ast":{"kind":"group","op":"AND","children":[
        {"kind":"condition","field":"imponibile","operator":"gte","value":500}]},
       "sort_by":"imponibile","order":"DESC","format":"csv"}'
# Gli stessi fuochi, i parenti in formato lungo (una riga per parente)
#   ... "format":"csv","parenti":true}'  -o parenti.csv
```

```r
# In R: le righe iniziali con # descrivono fonte e query
fuochi <- read.csv("fuochi.csv", comment.char = "#", fileEncoding = "UTF-8-BOM")
```

Oltre `EXPORT_MAX_ROWS` (default 100.000, più dell'intero dataset) la risposta è un `400` con un messaggio; l'export ha un limite di 20 richieste ogni 15 minuti per IP. Dettagli in [Backend e API](backend.md#411-export-della-ricerca-get-apicatastoexport).

### 9.2 Via lunga: le pagine dell'API

Vincoli: 300 richieste ogni 15 minuti per IP, al massimo 2000 righe per pagina.

```bash
#!/usr/bin/env bash
# Scarica tutti i fuochi con imponibile >= 500, ordinati per imponibile.
BASE="https://catasto.example.org/api/catasto/query"
BODY='{"ast":{"kind":"group","op":"AND","children":[
  {"kind":"condition","field":"imponibile","operator":"gte","value":500}]},
  "view":"table","limit":2000,"sort_by":"imponibile","order":"DESC"}'

page=1
while :; do
  resp=$(curl -s -X POST "$BASE" -H 'Content-Type: application/json' \
         -d "$(jq --argjson p "$page" '.page=$p' <<<"$BODY")")
  jq -c '.data[]' <<<"$resp" >> fuochi.ndjson
  total=$(jq '.pagination.totalPages' <<<"$resp")
  (( page >= total )) && break
  page=$((page+1)); sleep 1
done
```

### 9.3 Note

- Rispettare `RateLimit-Remaining` negli header; oltre la soglia si riceve `429`.
- L'ordinamento è stabile (a parità di valore decide l'id del fuoco): le pagine non si sovrappongono e nessun fuoco viene saltato.
- Per i parenti di ogni fuoco: `GET /api/parenti/:id`, oppure l'export con `parenti=true`.
- I dati estratti sono dati della fonte (più eventuali segnature della portata, dati contribuiti già verificati); i valori economici restano in fiorini, non convertiti né arrotondati. Nelle pubblicazioni va citata la fonte (vedi [§11](#11-riferimenti-e-fonti)).

---

## 10. UC-8 — Installare e aggiornare il portale

**Attore**: amministratore di sistema · **Obiettivo**: mettere in produzione il portale e tenerlo aggiornato. La procedura completa è in [Installazione e deployment](guides.md).

### 10.1 Prima installazione

1. Copia `docker-compose.yml` sul server e crea `.env` a partire da `.env.prod.example` (password MySQL, `SEGNALAZIONI_SALT`, `MODERAZIONE_SECRET`, `FORMSUBMIT_*`, `CORS_ORIGIN`).
2. Mette il dump in `init/Catasto.sql`.
3. `docker compose up -d`: MySQL importa il dump al primo avvio (può richiedere diversi minuti); il backend parte quando il DB è sano.
4. Il backend applica da solo le migrazioni all'avvio: in `docker compose logs app` compaiono le righe `✅ 001_segnalazioni.sql`.
5. Verifica: `curl http://127.0.0.1:1427/health` → `{"status":"ok","db":"up"}`; il sito risponde su `:1427`.
6. Configura il terminatore TLS (reverse proxy o CDN) davanti alla porta 1427.
7. Invia una segnalazione di prova e conferma l'email di attivazione di FormSubmit.

### 10.2 Aggiornamento

```mermaid
flowchart LR
    A[Merge su main] --> B[CI verde]
    B --> C[Immagini :latest e :sha su Docker Hub]
    C --> D{Aggiornamento}
    D -->|manuale| E["docker compose pull app<br/>docker compose up -d app"]
    D -->|automatico| F[Polling del registro<br/>es. Watchtower]
    E --> G[Avvio del backend:<br/>migrazioni mancanti applicate]
    F --> G
    G --> H{/health ok?}
    H -->|sì| I[Fine]
    H -->|no| L[docker compose logs app]
```

### 10.3 Varianti

- *Ritorno a una versione precedente*: nel compose sostituire `:latest` con il tag SHA corto e rifare `up -d`.
- *Reimport completo del dump*: solo sul database di sviluppo ([Installazione e deployment](guides.md), §6.2). In produzione il database è comune ai due siti e contiene le segnalazioni: non si ricrea dal dump.

---

## 11. Riferimenti e fonti

- Fonte: Archivio di Stato di Firenze (ASFi), fondo Catasto, serie archivistiche dei *campioni* e delle *portate* (Catasto fiorentino del 1427/30).
- Herlihy, David, e Christiane Klapisch-Zuber. *Les Toscans et leurs familles. Une étude du catasto florentin de 1427*. Paris: Presses de la Fondation nationale des sciences politiques – Éditions de l'EHESS, 1978.
- Dati digitalizzati: ACRH, <https://journals.openedition.org/acrh/7458>.
- Immagini: Archivio di Stato di Firenze, Portale Archivi Nazionali, servizio IIIF.

---

## 12. Registro delle modifiche

| Versione | Data | Autore | Descrizione |
|---|---|---|---|
| 1.x | — | — | Versioni precedenti, senza registro |
| 2.0 | 2026-10-29 | Pasquale Ruotolo | Riscrittura secondo CAT-DOC-00 e traduzione inglese |
| 2.1 | 2026-11-01 | Pasquale Ruotolo | UC-8 aggiornato all'immagine Docker unica (servizio `app`) |
| 2.2 | 2026-12-27 | Pasquale Ruotolo | UC-8: il reimport del dump riguarda solo lo sviluppo |
| 2.3 | 2026-12-27 | Pasquale Ruotolo | UC-5 e UC-6: moderazione dal pannello `/admin`; UC-8: senza `ADMIN_TOKEN` |
