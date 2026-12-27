# Frontend

🇮🇹 **Italiano** · 🇬🇧 [English](en/frontend.md)

| Campo | Valore |
|---|---|
| Identificativo | `CAT-DOC-04` |
| Versione | 2.24 |
| Data | 2026-12-27 |
| Stato | Approvato |
| Classificazione | Pubblico |
| Responsabili | Antonio Orfitelli, Pasquale Ruotolo |
| Lingua | Italiano (testo di riferimento) |
| Traduzione | [Frontend](en/frontend.md) |
| Documenti collegati | [CAT-DOC-00 Standard documentale](standard-documentale.md) · [CAT-DOC-01 Installazione e deployment](guides.md) · [CAT-DOC-02 Architettura e modello dati](architettura.md) · [CAT-DOC-03 Backend e API](backend.md) · [CAT-DOC-05 Casi d'uso](casi-d-uso.md) · [CAT-DOC-06 Revisione del codice](revisione-codice.md) · [Readme del repository](../readme.md) |

---

## 1. Scopo e destinatari

Il documento è rivolto agli sviluppatori che lavorano sull'interfaccia del portale del Catasto fiorentino del 1427/30 (`frontend-catasto/`) e a chi la configura e la distribuisce. Descrive pagine, struttura del codice, flusso dei dati, funzionalità, lingua, tema, build, deploy, test e limiti noti. Le API usate dall'interfaccia sono descritte in [Backend e API](backend.md), il quadro generale e il modello dati in [Architettura e modello dati](architettura.md), i percorsi degli utenti in [Casi d'uso](casi-d-uso.md).

---

## 2. Panoramica

### 2.1 Tecnologie

Applicazione **React 18 + TypeScript** costruita con **Vite 7**, stile **Tailwind CSS v4**, dati via **TanStack Query 5** e routing con **React Router 7**. Interfaccia in italiano e in inglese (§7), tema chiaro e scuro (§8), obiettivo di accessibilità WCAG 2.1 AA.

### 2.2 Provenienza dei dati mostrati

Secondo lo [standard documentale](standard-documentale.md) (§5.6), l'interfaccia mostra dati di tre livelli di provenienza:

| Livello | Nell'interfaccia |
|---|---|
| **Dato della fonte** | Campi dei fuochi e dei parenti (ricerca Herlihy–Klapisch-Zuber, digitalizzazione ACRH), riferimento al campione (volume e carta), immagini delle carte dal servizio IIIF dell'Archivio di Stato di Firenze |
| **Dato contribuito** | Segnatura della portata, mostrata solo dopo la verifica della redazione (§6.4, §6.11) |
| **Dato derivato** | Statistiche, medie e mediane, differenze nel confronto, traduzioni inglesi dei valori (fornite dal backend), ordinamenti |

Un dato assente nella fonte resta assente anche nell'interfaccia: non diventa 0, non produce differenze nel confronto e nelle statistiche compare come "—" (§6.6, §6.8, §10.2). I valori economici sono in fiorini (fl.), come nei dati di origine.

---

## 3. Pagine

| Percorso | Componente | Contenuto |
|---|---|---|
| `/` | `pages/HomePage.tsx` | Applicazione principale (Consultazione): indice laterale, ricerca semplice/avanzata, tabella e statistiche, paginazione, visore, segnalazioni, export, confronto |
| `/banco` | `pages/BancoPage.tsx` | Banco di lavoro: query come frase, colonne a scelta, grafici sui risultati, raccolte, tabella densa (lazy) |
| `/informazioni` | `pages/InfoPage.tsx` | Descrizione del progetto e crediti (caricata in lazy) |
| `/glossario` | `pages/GlossarioPage.tsx` | Termini del catasto con le definizioni, un'ancora per voce (lazy) |
| `/contatti` | `pages/ContattiPage.tsx` | Indirizzi email e link al repository (lazy) |
| `/mappa` | `pages/MappaPage.tsx` | Prototipo della mappa dei fuochi: un cerchio per luogo (Leaflet, fondo OpenStreetMap o Carta dell'Inghirami dal WMS della Regione Toscana), colore per certezza della posizione o per indicatore (imponibile medio, mestiere, migrazione, membri per fuoco), soglia di fuochi, scheda del luogo, elenco accessibile da tastiera dei luoghi principali. La ricerca arriva dall'URL (`features/mappa/lib/ricerca.ts`): filtri della ricerca semplice nella query string (`/mappa?mestiere=3`), ricerca avanzata nel fragment (`/mappa#q=…`, stessa codifica dei link condivisi); dati da `GET /api/mappa/luoghi` o `POST /api/mappa/query`. `?luogo=<id_registrazione>` apre la scheda del luogo e centra la mappa (se il luogo non è localizzato compare una nota). Dalla scheda si segnala una localizzazione errata (§ 6.11). Voce **Mappa** nel menu (lazy) |
| `/admin` | `pages/AdminPage.tsx` | Pannello della redazione (§ 6.12): solo in italiano, `noindex`, senza collegamenti dal sito (lazy) |

`FilterProvider` avvolge il router: i filtri restano impostati anche passando da una pagina all'altra. `CompareProvider` (la selezione dei fuochi) e la vista di confronto stanno in `App.tsx` sopra le route: la selezione fatta in Consultazione vale anche nel Banco di lavoro.

---

## 4. Struttura del codice

```
frontend-catasto/
├── index.html                 # lang="it", carica public/theme-init.js prima del paint
├── public/theme-init.js       # applica il tema salvato (file separato: la CSP vieta script inline)
├── vercel.json                # alternativa di deploy statico
└── src/
    ├── main.tsx · App.tsx     # bootstrap, route, lazy loading
    ├── providers/Providers.tsx# QueryClient (retry 1, niente refetch al focus)
    ├── context/FilterContext.tsx
    ├── api/
    │   ├── client.ts          # apiRequest, apiDownload, base URL, messaggi d'errore per l'utente
    │   └── catastoService.ts  # tutte le chiamate al backend
    ├── hooks/
    │   ├── useCatastoFilters.ts   # stato dei filtri, AST, ordinamento, link condivisi
    │   ├── useCatastoData.ts      # tabella paginata + parenti della riga aperta
    │   ├── useCatastoSidebar.ts   # indice a caricamento progressivo
    │   ├── useDebouncedValue.ts · useDarkMode.ts · useMediaQuery.ts · useModal.ts
    ├── components/
    │   ├── layout/            # Header, Footer, Sidebar (lista virtualizzata)
    │   └── common/            # CustomAutocomplete, CustomNumberInput, Spinner
    ├── features/
    │   ├── catasto/
    │   │   ├── components/    # FilterPanel, AdvancedSearchPanel, QueryBuilder,
    │   │   │                  # CatastoTable, CatastoRow, Pagination, ArchivioViewerModal,
    │   │   │                  # ExportMenu
    │   │   └── lib/           # logica pura, testata
    │   │       ├── simple-filters.ts   # filtri semplici → parametri di query
    │   │       ├── query-ast-utils.ts  # pruneAst: toglie condizioni incomplete
    │   │       ├── query-describe.ts   # AST → frase leggibile (describeQuery di @catasto/shared)
    │   │       ├── download.ts         # salvataggio di un Blob come file
    │   │       ├── query-share.ts      # AST ⇄ link #q=…
    │   │       ├── saved-queries.ts    # query salvate in localStorage
    │   │       ├── archivio.ts         # volumi in due parti, ricerca della carta, URL IIIF
    │   │       └── segnatura.ts        # parser della segnatura (da @catasto/shared)
    │   ├── admin/             # pannello /admin: api.ts, prossima.ts, components/
    │   └── segnalazioni/
    │       ├── components/SegnalazioneModal.tsx
    │       ├── components/SegnalazioneLuogoModal.tsx
    │       └── api/create-segnalazione.ts
    └── pages/
```

Regole e tipi comuni (campi interrogabili, operatori, limiti dell'AST, parser della segnatura) arrivano da `@catasto/shared`, che Vite importa direttamente dal sorgente (`packages/shared/src`).

Altri moduli citati in questo documento: `features/glossary`, `features/tour`, `features/compare`, `features/banco`, `components/common/Tabs.tsx`, `api/fuochi-by-ids.ts`, `src/i18n/`.

---

## 5. Stato e flusso dei dati

### 5.1 Diagramma

```mermaid
flowchart TD
    subgraph UI
      FP[FilterPanel<br/>ricerca semplice]
      AP[AdvancedSearchPanel<br/>QueryBuilder]
      SB[Sidebar]
      TB[CatastoTable / CatastoRow]
      VM[ArchivioViewerModal]
      SM[SegnalazioneModal]
    end

    FC[FilterContext<br/>useCatastoFilters]
    DB[useDebouncedValue<br/>350 ms]
    CD[useCatastoData<br/>React Query]
    CS[useCatastoSidebar<br/>fetch + AbortController]
    SVC[api/catastoService.ts]

    FP --> FC
    AP --> FC
    FC -->|searchParams| DB
    DB --> CD
    DB --> CS
    CD --> TB
    CS --> SB
    SB -->|click: pagina = indice/50| TB
    TB --> VM
    TB --> SM
    CD --> SVC
    CS --> SVC
    VM --> SVC
    SM --> SVC
    SVC -->|HTTP| API[(Backend /api)]
```

### 5.2 Regole

- **`useCatastoFilters`** contiene i filtri semplici, l'ordinamento, la modalità avanzata, l'AST in modifica e l'AST "potato" (`queryAst`, senza condizioni incomplete). Produce un unico oggetto `searchParams`.
- **Debounce**: l'intero `searchParams` è ritardato di 350 ms, quindi digitazione, menu e ordinamenti generano una sola richiesta.
- **Modalità esclusive**: in ricerca avanzata l'AST *sostituisce* i filtri semplici (non li combina).
- **Tabella** (`useCatastoData`): chiave React Query `["catastoData", search, page]`, 50 righe per pagina, `keepPreviousData` durante il cambio pagina. Una sola riga aperta alla volta; i parenti si caricano solo quando la riga viene aperta (cache 10 min).
- **Indice** (`useCatastoSidebar`): blocchi da 1000 voci con scroll infinito; ogni nuova ricerca annulla la precedente.
- **URL**: l'unico stato nell'URL sono i frammenti `#q=` (ricerca condivisa) e `#confronta=` (confronto condiviso), letti una volta all'avvio e poi rimossi.

### 5.3 Chiamate al backend

| Funzione | Endpoint | Quando |
|---|---|---|
| `fetchFuochi(search, "table")` | `GET /api/catasto` o `POST /api/catasto/query` | ricerca semplice / avanzata |
| `fetchFuochi(search, "sidebar")` | `GET /api/catasto/sidebar` o `POST /api/catasto/query` (`view: "sidebar"`) | indice |
| `fetchParenti(id)` | `GET /api/parenti/:id` | apertura di una riga |
| `fetchFilterOptions(geo)` | `GET /api/filters?serie=&quartiere=&piviere=` | avvio e cambio di livello geografico |
| `fetchManifest(id)` | `GET /api/catasto/manifest/:id` | apertura del visore |
| `createSegnalazione(body)` | `POST /api/segnalazioni` | invio di una segnalazione |
| `fetchFuochiByIds(ids)` | `GET /api/catasto/fuochi?ids=` | selezione del confronto (`api/fuochi-by-ids.ts` divide le liste lunghe in blocchi) |
| `fetchSuggest(q)` | `GET /api/catasto/suggest?q=` | «Trova e aggiungi» del Banco |
| `fetchStats(search)` | `GET /api/catasto/stats` o `POST /api/catasto/query/stats` | scheda **Statistiche** aperta |
| `downloadExport(search, opzioni)` | `GET /api/catasto/export` o `POST /api/catasto/query/export` | pulsante **Esporta** |
| `fetchMappaLuoghi({ filtri, ast })` | `GET /api/mappa/luoghi` o `POST /api/mappa/query` | pagina **Mappa** |

`api/client.ts` usa `VITE_API_URL`; se manca, in produzione chiama la stessa origine (`/api`, servita dallo stesso processo che serve il sito), in sviluppo `http://localhost:3005`. Gli errori 4xx mostrano il messaggio del backend, gli altri un testo generico in italiano.

---

## 6. Funzionalità

### 6.1 Ricerca semplice (`FilterPanel`)

- In alto l'interruttore **Ricerca semplice | Ricerca avanzata** e, a destra, **Azzera filtri**.
- Su una riga sola: **Cerca Persona**, **Cerca Località**, **Volume**, i pulsanti **Altri filtri** e **Aggiorna**.
- Pannello **Altri filtri** (con contatore dei filtri attivi):
  - attributi a scelta con autocompletamento: Mestiere, Rapporto, Bestiame, Immigrazione, Particolarità parente, Casa;
  - geografia a cascata **Serie → Quartiere → Piviere → Popolo** (cambiare un livello azzera quelli sotto e restringe le opzioni). Qui *Serie* è la serie territoriale (città, contado, distretto), non una serie archivistica;
  - intervalli min/max in fiorini (fl.): Fortune, Credito, Credito ai Monti, Imponibile, Deduzioni.
- **Azzera filtri** ripristina filtri, ordinamento e AST.
- `CustomAutocomplete` è un combobox ARIA completo (frecce, Home/End, Invio, Esc, Canc), mostra al massimo 100 voci per volta.

### 6.2 Ricerca avanzata (`AdvancedSearchPanel`, `QueryBuilder`)

- Gruppi **Tutte** (AND) / **Almeno una** (OR), con **Escludi** (NOT) e annidamento fino a 5 livelli.
- Ogni condizione: campo → operatore compatibile col tipo → valore (testo, numero, intervallo, scelta singola o multipla).
- **Anteprima** in linguaggio naturale, ad esempio (illustrativo): *Mostra i fuochi dove Mestiere è uguale a "Lanaiolo" e (Fortune maggiore di 1000 oppure Casa è uguale a "Propria")*.
- **Filtri salvati**: in `localStorage` (`catasto.savedQueries.v1`, max 50, nome max 60 caratteri); stesso nome = sovrascrittura. Restano sul dispositivo; le voci con una struttura non valida vengono scartate.
- **Condividi link**: copia `https://…/#q=<base64url del JSON dell'AST>` (max 2000 caratteri). Il frammento `#` non arriva ai log dei server. Chi apre il link entra direttamente in ricerca avanzata; un link con una query malformata viene ignorato.

### 6.3 Indice laterale (`Sidebar`)

Elenco virtualizzato (nome + mestiere) dei fuochi della ricerca corrente. Cliccando una voce la tabella passa alla pagina corrispondente (`indice / 50 + 1`). Aperto di default su desktop, a sovrapposizione su mobile.

### 6.4 Tabella e scheda del fuoco (`CatastoTable`, `CatastoRow`)

- Desktop (≥ 1024 px): tabella con colonne **Capofamiglia**, **Località**, **Dati sintetici**, **Riferimenti**, ordinabili (tranne Riferimenti) con `aria-sort`. Mobile: schede.
- **Riferimenti**:
  - **Campione** "Vol. X c. Y" (volume e carta del campione, dato della fonte; in forma di segnatura `ASFi, Catasto, <volume>, c. <n><r|v>`): apre il visore se il volume è digitalizzato;
  - **Portata**: compare quando la redazione ha pubblicato la segnatura (dato contribuito); apre il visore se anche quel volume è digitalizzato.
- **Riga aperta**:
  - *Dettagli economici*: credito, credito ai monti, fortune, deduzioni, imponibile in fiorini; bestiame, immigrazione, rapporto di mestiere, particolarità;
  - *Composizione familiare*: parentela, sesso, età, stato civile, particolarità di ogni membro. `eta()` in `formato.ts` scrive per esteso le età codificate nella fonte: 0 «meno di 1 anno», 81 «79 o 81», 91 «89 o 91», 99 «99 o più» (anche nel confronto);
  - azioni **Segnala un errore** e, se manca la portata, **contribuisci** con la segnatura.

### 6.5 Glossario e aiuto contestuale (`features/glossary`, `features/tour`)

- **Glossario come dato unico**: `src/i18n/glossary.ts` (termine, definizione breve e, se serve, estesa, in italiano e inglese). Le definizioni riprendono il glossario di [Architettura e modello dati](architettura.md) e vanno riviste dagli autori prima di aggiungere voci: un termine senza definizione verificata non entra. `FIELD_TERMS` dice, per **ogni** campo di `FIELD_REGISTRY`, quale voce lo spiega (`null` = nessun termine tecnico o nessuna definizione verificata); un test fallisce se un campo nuovo non ha una decisione. Lo stesso glossario è allineato alla terminologia controllata dello [standard documentale](standard-documentale.md) (§6).
- **Suggerimenti** (`GlossaryTerm`): pulsante "i" accanto alle etichette nella tabella (Capofamiglia → capofamiglia, Riferimenti → campione), nella scheda del fuoco (dati economici), nei filtri (tutti, tranne le ricerche per persona e località), nel QueryBuilder (campo scelto) e nella tabella delle statistiche. Si apre al passaggio del mouse, al focus e al tocco; Esc lo chiude e restituisce il focus; la definizione è sempre collegata con `aria-describedby`; il riquadro (in un portal, così la tabella non lo taglia) contiene il link **Approfondisci** alla voce del glossario. Sta accanto ai controlli, mai dentro un altro pulsante o un `<label>`.
- **Pagina `/glossario`**: tutte le voci divise nei temi di `GLOSSARY_THEMES`, ciascuna con l'ancora `#termine-<id>` (portata in vista e messa a fuoco all'arrivo) e un indice iniziale, anch'esso per tema. Collegata dal footer.
- **Percorso guidato** (`GuidedTour`): cinque passi (ricerca, scheda del fuoco, visore, segnalazione, confronto/export/statistiche) in una finestra modale. Si apre da sola alla prima visita della home, ma non sopra un link condiviso; chiuderla in qualunque modo (Salta, Esc, Ho capito) la segna come vista in `localStorage` (`catasto.tour.v1`); il pulsante **Guida** nell'header la riapre.

### 6.6 Selezione e confronto tra fuochi (`features/compare`)

- Casella **Seleziona** piccola e senza testo su ogni riga e scheda, in Consultazione e nel Banco: si scelgono fino a `SELECTION_MAX_FUOCHI` (500) fuochi, anche da pagine o ricerche diverse. La riga selezionata ha il fondo appena tinto e un filetto a sinistra.
- **Barra della selezione** in basso, con il solo filo in alto. Parte **ridotta** a una riga sottile, «N fuochi selezionati ▴ · Esporta i selezionati · Confronta affiancati», così spuntare una riga non copre la pagina; il conto (pulsante con `aria-expanded`) la apre: «N fuochi selezionati ▾ Nome ×, Nome ×, e altri N · Aggiungi a una raccolta · Esporta i selezionati · Deseleziona · Confronta affiancati». **Confronta affiancati** è attivo da 2 a 5 fuochi (`COMPARE_MIN_FUOCHI`/`COMPARE_MAX_FUOCHI`); **Esporta i selezionati** scarica un CSV con il filtro `ids`; **Aggiungi a una raccolta** apre un piccolo pannello con le raccolte esistenti e il nome di una nuova. Uno spaziatore evita che la barra copra il fondo della pagina.
- **Vista di confronto** (finestra modale con `useModal`: Esc, focus intrappolato e restituito): su desktop una tabella con una colonna per fuoco e intestazioni di riga e di colonna; su mobile schede affiancate da scorrere. Righe: mestiere, rapporto di mestiere, località, casa; fortune, credito, credito ai monti, imponibile e deduzioni (in fiorini) con la differenza dal primo fuoco scritta in parole e con ▲/▼ (mai solo un colore; con un dato assente nessuna differenza); membri registrati, età e stato civile dei parenti; riferimento al campione con **Apri la carta** nel visore.
- **Stato**: la selezione (id) sta in `sessionStorage` (`catasto.compare.v1`) e vale per la sessione, insieme a una copia delle righe scelte dalla tabella (`catasto.compare.rows.v1`). I fuochi senza copia (link condiviso, raccolta messa nella selezione) si chiedono una volta a `GET /api/catasto/fuochi?ids=` in blocchi di 50 e diventano copie; a vista aperta gli stessi fuochi si ricaricano nella lingua attiva. Se l'endpoint non risponde (per esempio un'anteprima del frontend collegata a un backend non ancora aggiornato) bastano le copie, e l'errore compare solo per i fuochi che non hanno né l'una né l'altra fonte.
- **Link condiviso** `#confronta=12,345,678` (id illustrativi; pulsante **Copia il link** della vista): riapre la stessa selezione, e il confronto se i fuochi sono da 2 a 5. Id non validi o ripetuti vengono scartati senza errori; quelli inesistenti vengono tolti dopo la risposta del server, con un avviso nella barra e nella live region. Al caricamento il parametro viene tolto dal fragment lasciando il resto (es. `#q=`).

### 6.7 Banco di lavoro (`pages/BancoPage.tsx`, `features/banco`)

- **Query**: lo stesso AST della ricerca avanzata della Consultazione (`FilterContext`), quindi stessi risultati per la stessa query. Si legge come una frase («Fuochi dove serie è Città e mestiere è lanaiolo», da `describeNode`; esempio illustrativo), con «+ condizione», «Modifica come gruppi E/O» (apre `QueryBuilder`), «Salva la query» (`saved-queries.ts`) e «Copia il link» (`#q=`). Modificarla qui porta anche la Consultazione in ricerca avanzata.
- **Trova e aggiungi** (`FinderPanel`): per mettere fuochi in una raccolta o nella selezione senza cambiare la query. La scheda **Cerca** è una casella (combobox ARIA) che chiede `GET /api/catasto/suggest` mentre si scrive (pausa di 200 ms): capofamiglia, mestiere, popolo, quartiere, piviere, `#numero` o `vol. 79 c. 12`. `/` da qualunque punto della pagina porta nella casella, ↑↓ scorrono, Invio aggiunge (e non toglie mai), Esc chiude; un clic su una voce già dentro la toglie. La scheda **Incolla un elenco** legge i numeri da qualunque testo (`paste-ids.ts`), li controlla con `fetchFuochiByIds` e dice prima di aggiungere quanti sono nuovi, già dentro, ripetuti, oltre il limite o inesistenti. **Destinazione** sceglie fra la selezione, una raccolta o «+ nuova raccolta…» (`add-target.ts`, stesse operazioni per le due); si ricorda sul dispositivo (`catasto.banco.destinazione.v1`; la prima volta la raccolta più recente, se c'è) e aprire una raccolta la rende destinazione. Aggiunte e rimozioni, da qui, dalla tabella e dal pannello della raccolta, passano da `useTargetActions` e finiscono in un avviso in basso (`UndoToast`) con **Annulla**, che rimette anche l'ordine di prima.
- **Tabella | Grafici**: interruttore accanto a «Risultati», ricordato sul dispositivo (`catasto.banco.vista.v1`).
- **Tabella densa** (`BancoTable`): righe di 32 px, cifre tabellari a destra con il separatore delle migliaia, righe alterne appena tinte, ordinamento dalle intestazioni (le colonne che il backend sa ordinare); in fondo **media** e **mediana** di tutti i risultati, dalle statistiche (le bocche dalla distribuzione dei membri). 25, 50 (default), 100 o 200 righe per pagina. Il riferimento «Vol., c.» apre `ArchivioViewerModal`. La colonna a sinistra segue la destinazione di «Trova e aggiungi»: **+** aggiunge il fuoco, **✓** dice che c'è e lo toglie (al passaggio diventa **−**), un pulsante con `aria-pressed`; la riga che c'è dentro ha il fondo tinto e il filetto.
- **Pannello della destinazione** (`DestinationPanel`), accanto alla tabella: nome della raccolta (si rinomina sul posto) o «Selezione», quanti fuochi, l'elenco con l'ultimo aggiunto in alto e «togli», e le azioni (raccolta: Apri nel Banco, Copia il link, Esporta; selezione: Confronta affiancati, Esporta). I nomi si chiedono a `fetchFuochiByIds` solo per gli id che mancano. I dati arrivano dalla vista `banco` (`fetchFuochi(search, "banco", …)`), che aggiunge bocche ed età media.
- **Colonne** (`columns.ts`, `ColumnsMenu`): l'elenco viene da `FIELD_REGISTRY` più quattro colonne derivate (campione, quartiere » popolo, bocche, età media); i campi dei parenti restano filtri. Ogni colonna si accende o spegne e si trascina; le frecce ↑↓ fanno lo stesso da tastiera. La scelta sta in `localStorage` (`catasto.banco.colonne.v1`), ripulita alla lettura (chiavi ignote fuori, colonne nuove in coda); «ripristina» torna alla partenza. Il capofamiglia non si spegne.
- **Vista Grafici** (`ChartsView`, `charts-view.ts`, con `DistChart` delle statistiche): al posto della tabella, sui fuochi della **destinazione** (selezione o raccolta, con il filtro `ids`); se la destinazione è vuota, su **tutto il catasto**, e la pagina lo dice. Dati da `GET /api/catasto/stats`. In testa fuochi, parenti, bocche per fuoco, imponibile mediano e quota senza imponibile. Grafici: fasce dell'imponibile, bocche, mestieri, quartieri, piramide delle età (`AgePyramid`) e stato civile; ognuno a **barre** o a **torta** (anello con legenda, al massimo 7 fette in ordine di grandezza, le altre e «Altro» in «Altre voci», i non indicati tratteggiati per ultimi), scelta per grafico o per tutti con «Forma» e ricordata (`catasto.banco.grafici.v1`). **Confronta con tutto il catasto** (solo quando i grafici sono di una selezione o di una raccolta) chiede anche le statistiche senza filtri: una tacca su ogni barra, la quota nella legenda e nella tabella dei dati, e le voci del catasto assenti fra i fuochi mostrati compaiono a zero. Ogni grafico ha la sua tabella dei dati.
- **Raccolte** (`collections.ts`, `CollectionsPanel`): insiemi di fuochi scelti a mano, in `localStorage` (`catasto.raccolte.v1`, al massimo 50). Si aprono nel Banco (ricerca con il filtro `ids`), diventano la destinazione con «Aggiungi qui», si rinominano sul posto (`renameCollection`: niente nomi vuoti o già usati, senza badare alle maiuscole; Invio salva, Esc annulla), si mettono nella selezione per confrontarli o esportarli, si condividono con un link `/banco#raccolta=<nome>:<id,…>` che all'apertura salva la raccolta sul dispositivo. Le modifiche passano da un evento `catasto:raccolte`, così barra e pagina restano allineate anche senza `localStorage`.
- **Telefono**: un avviso dice che la pagina è pensata per il computer; resta usabile, con la tabella che scorre di lato.

### 6.8 Statistiche (`StatsPanel`)

- Schede **Tabella** / **Statistiche** sopra i risultati (pattern ARIA tabs, `components/common/Tabs.tsx`: frecce, Home, Fine). Le statistiche si caricano solo con la scheda aperta (`useCatastoStats`, chiave `["catastoStats", lang, ricerca senza ordinamento]`, 60 s) e seguono i filtri come la tabella. Un clic nell'indice laterale riporta alla tabella.
- Un `404` dall'endpoint (backend non ancora aggiornato) mostra "Statistiche non ancora disponibili" invece dell'errore generico; gli altri errori restano con **Riprova**. `apiRequest` lancia `ApiError` con lo status HTTP.
- Contenuto (dato derivato): fuochi, parenti e membri medi per fuoco; tabella delle misure economiche in fiorini (presenti, assenti, somma, media, mediana, quartili, minimo, massimo) con una spiegazione delle misure per chi studia; mestiere, quartiere, serie territoriale, numero di membri e stato civile, ognuno a **barre** o a **torta** con lo stesso componente della vista Grafici del Banco (`stats/DistChart.tsx`, voci da `stats/chart-items.ts`; la scelta si ricorda in `catasto.statistiche.grafici.v1`); piramide delle età per sesso.
- Grafici in HTML, senza librerie: una serie di dati = un colore (`--chart-1`), la piramide usa `--chart-1` e `--chart-2` con legenda e intestazioni dei due lati. La coppia di colori è validata (lightness, croma, separazione per daltonismo e contrasto) sia sul tema chiaro sia sullo scuro. Ogni barra ha accanto valore e quota; "Altro" e "Non indicato" hanno una trama a righe, non solo un colore; ogni grafico ha la sua **tabella dei dati** in un `<details>`. Le misure non calcolabili mostrano "—" con un testo per i lettori di schermo.

### 6.9 Export (`ExportMenu`)

- Pulsante **Esporta** accanto al numero di risultati: apre un pannello (Esc o clic fuori lo chiudono) con formato **CSV** o **Excel (XLSX)**, separatore del CSV (punto e virgola per Excel in italiano, predefinito in italiano; virgola per R, Python ed Excel in inglese) e **Includi i parenti**.
- L'export contiene tutte le pagine della ricerca mostrata in tabella (la stessa `search`, semplice o avanzata), nello stesso ordine. CSV con i parenti = due file scaricati uno dopo l'altro (fuochi e parenti); XLSX = un file con i fogli Info, Fuochi e Parenti.
- Il file arriva con `fetch` e viene salvato con un URL temporaneo (`lib/download.ts`): così un `400` (per esempio oltre il tetto di righe del server) diventa un messaggio nel pannello, non una pagina di errore. Lo stato ("Preparazione del file…", file scaricati) è in una live region.

### 6.10 Visore delle carte (`ArchivioViewerModal`)

Il visore mostra le carte del campione (unità: volume; componente: carta, recto/verso) dalle immagini IIIF dell'Archivio di Stato di Firenze.

```mermaid
flowchart LR
    A[Riga del fuoco<br/>volume, foglio, codice_archivio] --> B{Volume in due parti?<br/>18 29 35 41 46 78 80 125 193}
    B -->|sì| C[id della parte in base alla carta]
    B -->|no| D[codice_archivio]
    C --> E[GET /api/catasto/manifest/:id]
    D --> E
    E --> F[findFoglioIndex<br/>etichetta con carta a 4 cifre, poi 245r → 245]
    F -->|trovata| G[4 carte da quella del fuoco]
    F -->|non trovata| H[prima carta + avviso]
```

- Immagini IIIF a 1600 px, a piena risoluzione sopra il 120% di zoom; le carte vicine sono precaricate.
- Zoom 20–500% (rotella, pulsanti, tasti `+`/`-`), trascinamento, pinch e swipe su touch, frecce per cambiare carta, **Adatta** per ripristinare.
- Link alla **scheda del volume** sul Portale Archivi Nazionali e pulsante **Segnala segnatura**.
- `useModal` gestisce Esc, focus trap, ripristino del focus, blocco dello scroll e modali sovrapposte.

### 6.11 Segnalazioni (`SegnalazioneModal`)

| Tipo | Campi | Note |
|---|---|---|
| **Dato errato** | a chi si riferisce (il fuoco o un membro della famiglia), campo errato (obbligatorio), valore corretto | ogni dato della scheda è segnalabile, compresa la composizione della famiglia; il valore attuale viene allegato automaticamente |
| **Segnatura della portata** | segnatura (obbligatoria) | prefisso implicito `ASFi, Catasto`; casella "altro fondo" per toglierlo |
| **Altro** | valore proposto o note | |
| *tutti* | email obbligatoria; note (max 2000) e un'immagine, facoltative | campo nascosto `website` come honeypot; l'immagine la riduce `lib/comprimi-immagine.ts` a un JPEG di 1600 px e max 400 kB, senza metadati |

Dopo l'invio compare la conferma "verificata dalla redazione": nulla viene pubblicato senza moderazione. Una segnatura proposta diventa dato contribuito solo dopo questa verifica; fino ad allora non si cita come certa.

**Localizzazione errata** (`SegnalazioneLuogoModal`). Si apre dalla scheda del luogo nella pagina **Mappa**, non da quella del fuoco: la finestra dei fuochi propone solo i tipi di `TIPI_SEGNALAZIONE_FUOCO`. Mostra il luogo e la posizione attuale con la certezza, e chiede dove si trova il luogo (max 300 caratteri), le coordinate facoltative (due numeri separati da virgola, punto e virgola o spazio; latitudine 42–45, longitudine 9–13), fonte o note, un'immagine facoltativa e l'email, obbligatoria. Serve almeno uno fra luogo, coordinate e note. Il testo e le coordinate formano `valore_proposto` («Ginestra Fiorentina — 43.7412, 11.1534»); la posizione attuale la registra il server. Accettare la segnalazione non sposta il punto sulla mappa: la redazione importa la correzione con `db:import-luoghi` (vedi `backend.md`).

**Collegamenti alla mappa.** Nella Consultazione il link **Vedi sulla mappa**, accanto alle schede Tabella e Statistiche, apre la mappa con la ricerca corrente (`urlMappa`: filtri semplici o AST; ordinamento e raccolta esclusi). Nella scheda del fuoco il link **Luogo sulla mappa** apre `/mappa?luogo=<id_registrazione>` (`urlLuogo`), se il fuoco ha un luogo. La mappa si centra a zoom 15 (`ZOOM_LUOGO` in `MappaLeaflet.tsx`), da cui si leggono le frazioni e le strade intorno. Il luogo selezionato ha un cerchio di almeno 9 px di raggio, il nome sempre scritto accanto, e resta visibile anche sopra le zone di una città.

**Fuochi o bocche** (`Misura` in `lib/mappa.ts`). Lo switch **Fuochi / Bocche**, una levetta (`role="switch"`) con le due parole ai lati, passa dai fuochi alle bocche, cioè ai membri registrati, capofamiglia compreso. Cambiano la grandezza dei cerchi, i numeri accanto ai nomi, i totali e le quote delle città, i conteggi per certezza e l'ordine degli elenchi. Restano in fuochi la soglia minima, così le due viste mostrano gli stessi luoghi, e **Mostra i fuochi**, che apre un elenco di famiglie. I cerchi delle bocche sono divisi per 4,4, le persone per fuoco in tutto il catasto: nelle due misure occupano circa la stessa area, e crescono solo dove le famiglie sono più grandi. Se il backend non dà `bocche`, lo switch non compare.

**Limiti della mappa** (`LIMITI` in `MappaLeaflet.tsx`). La mappa resta sulla Toscana: non si trascina oltre i confini della regione e non si allontana più di quanto serve a vederla intera. Lo zoom minimo dipende dalla misura del riquadro e si ricalcola quando cambia; se il riquadro è più largo della regione, ai lati si vedono i territori vicini. Un luogo fuori da questi limiti non sarebbe raggiungibile: per localizzarne uno vanno allargati.

**Firenze per gonfalone** (`features/mappa/PannelloFirenze.tsx`, `lib/gonfaloni.ts`). Nella mappa della Toscana la città è un simbolo unico, il giglio, con il totale dei fuochi. Un clic, o lo zoom da 13 in su, apre i 16 gonfaloni colorati per quartiere (azzurro Santa Croce, rosso Santa Maria Novella, verde San Giovanni, ocra Santo Spirito al posto del bianco, che sulla carta non si leggerebbe) e il pannello elenca le stesse voci, tutte raggiungibili da tastiera. La scheda del gonfalone dà fuochi, quota sulla città, quartiere e indicatori. `?gonfalone=<id_piviere>` la apre dall'URL, e così `?luogo=` con un luogo della città. I dati vengono da `firenze` in `GET /api/mappa/luoghi`: se manca, la città non compare.

I confini stanno in `features/mappa/data/confini-gonfaloni.json` (GeoJSON, un poligono per gonfalone, `codice` del codice delle località). Sono ricalcati dalla carta di Online Catasto, Brown University, citata nel pannello; i diritti d'uso della fonte sono ancora da verificare. Il file è facoltativo: senza, restano il simbolo, l'elenco e le schede. I confini sono indicativi e senza un controllo storico, soprattutto in centro.

**Pisa per quartiere** (`PannelloCappelle.tsx`, `lib/pisa.ts`). Come Firenze: da lontano un simbolo, la croce pisana, da vicino i quattro quartieri (Kinzica, Ponte, Mezzo, Fuori Porta). La scheda del quartiere elenca le sue cappelle, e da ciascuna si aprono i suoi fuochi. Le sei cappelle che stavano fuori dalle mura (`CAPPELLE_FUORI_MURA_PISA` in `@catasto/shared`) sono a parte: non entrano nel numero del quartiere né nella zona. **Mostra i fuochi** usa invece i filtri del quartiere, che le comprendono, e la scheda lo scrive. Anche i fuochi senza quartiere hanno un elenco a parte. `?pisa=<id_quartiere>` apre la scheda, e così `?luogo=` con una cappella; `quartiere` è già un filtro della ricerca. I luoghi di Pisa non si disegnano come cerchi, perché quasi tutti hanno la posizione generica della città: fa eccezione una cappella fuori dalle mura con una posizione sua. I dati vengono da `pisa` in `GET /api/mappa/luoghi`: se manca, le cappelle restano cerchi.

I confini stanno in `features/mappa/data/confini-quartieri-pisa.json` (GeoJSON, `id` è `id_quartiere`). La divisione viene da «I quartieri storici pisani» della Compagnia dello StilePisano, citata nel pannello; il bordo esterno segue soprattutto le mura e i lungarni di OpenStreetMap. Il confine di Mezzo è adattato, senza una fonte storica, perché San Frediano, San Salvatore, Santa Cecilia e San Michele in Borgo cadano nel quartiere del catasto: `cappelle.test.ts` controlla 21 chiese. Le divisioni interne possono scostarsi di circa 75 metri, e di oltre 200 verso la Cittadella.

**Volterra per contrada** (`lib/volterra.ts`). Da lontano il simbolo, il grifone con la serpe, da vicino le otto contrade del catasto. Ogni contrada è già un luogo del database (serie 32), quindi indicatori e filtri vengono da `luoghi` e l'API non cambia. `?luogo=` con una contrada apre la città con la sua scheda. I fuochi registrati solo come «Città di Volterra» contano nel totale e sono a parte nel pannello. Nessun luogo di Volterra si disegna come cerchio.

I confini stanno in `features/mappa/data/confini-contrade-volterra.json` (GeoJSON, `id` è `id_registrazione`). Non esiste una carta del Quattrocento: le contrade sono ricostruite dalle strade, porte e case descritte da P. Ircani Menichini, *Il quotidiano e i luoghi di Volterra nel catasto del 1429-30* (2007), con l'aiuto delle pagine di volterracity.com, su mura e strade di OpenStreetMap. I tratti senza una fonte sono nell'elenco `approssimati` dello stesso file e sulla carta sono tratteggiati, come spiega la legenda in basso a sinistra (`LegendaConfini.tsx`); San Giusto è quasi tutta un'indicazione, perché il terreno è franato nelle Balze. `volterra.test.ts` controlla 11 luoghi noti. Nello stemma il grifone è attestato nel Quattrocento (Giovanni Santi, per l'elmo donato a Federico da Montefeltro nel 1472), la serpe viene dallo stemma del 1278 e i colori da quello attuale.

**San Miniato per terziere** (`lib/san-miniato.ts`). Da lontano il leone con spada e corona, da vicino i tre terzieri. Il catasto ne registra due, Poggighisi («Poggiguisi» nel database) e Fuoriporta: Castelvecchio ha un id negativo, si disegna rigato e senza numeri (terza voce della legenda), e la sua scheda spiega perché è vuoto. Nel volume 309 le due voci si susseguono senza spazio per una terza (fogli 151-310 e dal 311); alcuni nomi rari dei magistrati di Castelvecchio del 1392-1399 ricompaiono in entrambe. È un indizio che le sue famiglie siano contate lì, non una prova. I luoghi del contado che hanno come posizione la città perché la loro non è nota non si disegnano sopra i terzieri: sono elencati nel pannello.

I confini stanno in `features/mappa/data/confini-terzieri-san-miniato.json`. Sono disegnati dietro le case delle strade che F. Fiumalbi, «Terzieri e contrade di San Miniato nel '300» (SMARTARC, 2020), ricava dallo statuto del 1337, su OpenStreetMap; il suo schema è servito solo da confronto. Sono approssimati il colle della Rocca, piazza Buonaparte e San Francesco. `san-miniato.test.ts` controlla 12 luoghi noti. Lo stemma viene dallo statuto del 1337 e dall'affresco del 1410.

**Prato per porta** (`lib/prato.ts`). Da lontano lo stemma del Comune, da vicino le otto porte del cerchio vecchio, con cui il catasto divide la città. Ogni porta è già un luogo del database (`id_registrazione` 618-625), quindi la zona non dipende dalla posizione del luogo. I fuochi comprendono i sobborghi fuori dalle mura, che non sono disegnati. I 16 luoghi del contado che hanno come posizione la città sono elencati nel pannello.

I confini stanno in `features/mappa/data/confini-porte-prato.json`. Il bordo esterno segue le mura trecentesche di OpenStreetMap; a nord, dove sono scomparse, il catasto ottocentesco (CASTORE). L'ordine e il posto delle porte vengono da E. Repetti, *Dizionario geografico fisico storico della Toscana*, vol. IV (1841). **I confini fra una porta e l'altra sono ricostruiti dalle case del catasto**: molte dichiarazioni dicono in quale porta e in quale via sta la casa. Se due porte nominano la stessa via, il confine passa lì o vicino; negli altri casi il luogo resta tutto dalla parte della sua porta. Fra un punto e l'altro la linea segue le strade di OpenStreetMap.

| Confine | Appoggio (ASFi, Catasto; del volume 135 si dà la foto) | Grado |
|---|---|---|
| Tiezi, Capo di Ponte | Via degli Ammannati, due case una di fronte all'altra (176, c. 533); vicolo Fior di Vetta (176, cc. 472v, 559v, 625) | Buono |
| Santa Trinita, Leone | Via Cambioni (176, cc. 352, 373, 379v, 418; 135, foto 617 e 657) | Buono |
| San Giovanni, Tiezi | Via dei Lanaioli (176, cc. 606, 612v); Mercatale (176, cc. 547, 588, 629; 175, cc. 22, 25) | Discreto |
| Travaglio, San Giovanni | Piazza della pieve (176, cc. 529, 594v) | Discreto |
| Capo di Ponte, A Corte | Calimala (176, cc. 476, 482v, 485, 508v); Santa Chiara (176, c. 428v) | Discreto |
| Leone, Gualdimare | Porcellatico e chiasso del Tignoso, in Leone (135, foto 451 e 463) | Da un lato |
| Santa Trinita, A Corte | San Jacopo e le Carbonaie, in Santa Trinita (176, cc. 368v, 369v, 375) | Da un lato |
| Travaglio, Capo di Ponte | Loggia dei Guazzalotti e San Girolamo, in Capo di Ponte (176, cc. 375, 485v) | Da un lato |
| Gualdimare, Travaglio; Travaglio, Tiezi; Santa Trinita, Capo di Ponte | Nessuna casa letta | Ipotesi |

I nomi antichi sono collegati alle vie di oggi con G. Miniati, *Narrazione e disegno della terra di Prato* (1596), e con le schede *Storia delle strade* del Comune di Prato.

**Perché sono approssimati.** Le case danno dei punti, non una linea. Verso le mura nuove i punti mancano quasi del tutto. Le case sono state lette per cinque porte: mancano A Corte, Gualdimare e Travaglio. Le carte sono state trascritte con un modello automatico, quasi sempre una sola volta, e vanno ricontrollate. Le linee sono disegnate per rispettare i luoghi noti, quindi il loro accordo non è una prova indipendente. Restano due contraddizioni: il vicolo della Zecca, che il Comune mette in Porta Fuia, cade in Santa Trinita; il chiasso Sambucaio, in Santa Trinita, confina con una casa di Gualdimare (135, foto 25), ma qui le due porte non si toccano. Per questo i confini interni sono tutti in `approssimati`, tratteggiati, e il pannello lo dice.

Vanno rivisti con le case delle tre porte mancanti e con la «Descrizione della terra di Prato […] in octo porte» del 1555 (copia in Archivio di Stato di Prato, Buonamici, fasc. 3471), non ancora consultata. `prato.test.ts` controlla 16 luoghi noti.

Lo stemma è quello del Comune, in uso dalla prima metà del Trecento: rosso seminato di gigli d'oro, con il capo d'Angiò (azzurro, tre gigli d'oro e il rastrello rosso). I gigli d'oro su fondo rosso sono già nell'insegna del 1335 circa, al Museo di Palazzo Pretorio.

**Pistoia per quartiere** (`lib/pistoia.ts`). Come Pisa: da lontano lo stemma, da vicino i quattro quartieri che prendono il nome dalle porte (Lucchese, Guidi, Caldatica, Sant'Andrea), con le loro 29 cappelle nella scheda. Nessuna cappella è a parte. `?pistoia=<id_quartiere>` apre la scheda, e così `?luogo=` con una cappella. I dati vengono da `pistoia` in `GET /api/mappa/luoghi`.

I confini stanno in `features/mappa/data/confini-quartieri-pistoia.json` (GeoJSON, `id` è `id_quartiere`). Non è stata trovata nessuna carta né descrizione dei limiti fra i quartieri: tutti quelli interni sono una ricostruzione, tratteggiata sulla carta. Passano sulle vie di oggi in modo che ogni chiesa cada nel quartiere che le dà il catasto; dove non ci sono chiese vicine sono solo un'ipotesi. Il bordo esterno segue in modo semplificato le mura di OpenStreetMap. `cappelle.test.ts` controlla 28 chiese, con la posizione ricontrollata sulle fonti qui sotto. Restano tre dubbi:

- San Michele in Bonaccio (1555) non è controllata: si sa solo che era in via degli Orafi, e lo dice soltanto [Wikipedia](https://it.wikipedia.org/wiki/Chiesa_di_San_Michele_in_Bonaccio), proprio lungo il confine fra Porta Lucchese e Porta Sant'Andrea.
- Santa Maria «a Pietra Anselmi» (1542) è Santa Maria Presbiteri Anselmi («del prete Anselmo»), poi del Giglio, [parrocchia dal Duecento](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8420): il nome della banca dati è probabilmente una lettura sbagliata. Il catasto la mette in Porta Sant'Andrea, un atto del 1256 in Porta Lucchese (P. Gualtieri, *Pistoia nei secoli XII-XIII*, tesi di dottorato, Università di Firenze, 2010, n. 176). La carta segue il catasto: per questo Porta Sant'Andrea ha una punta verso la Sala.
- San Vitale (1557) fu ricostruita nel 1610 per mettere in linea la strada (Tolomei): il punto è quello della chiesa di oggi, quella del 1427 poteva essere poco lontano.

Santa Maria in Borgo (1546) è Santa Liberata: [«l'antico nome di S. Maria in Borgo divenne nel XV secolo S. Maria in Borgo Bambini, successivamente S. Liberata»](http://www.parrocchiasanbartolomeo.it/intinerari--percorso-1-2-3.html), scrive la parrocchia di San Bartolomeo, che ne ha preso il territorio.

**Una verifica indipendente.** Il catasto divide anche i dintorni della città in «Circonstanze» delle quattro porte, che non sono servite a disegnare i confini. Viste dal centro, la disposizione dei quartieri torna. Tornano anche i limiti fra Sant'Andrea e Guidi, a nord, e fra Guidi e Caldatica, a est. Gli altri due potrebbero essere spostati: quello fra Lucchese e Sant'Andrea più a nord-ovest (Sala sta sotto Porta Lucchese), quello fra Caldatica e Lucchese più a sud-ovest (Ramini e San Bastiano stanno sotto Porta Caldatica). È un indizio e non una prova: diverse posizioni sono approssimate, e i limiti della campagna non proseguono per forza dentro le mura. I confini quindi non sono stati cambiati. Vanno rivisti con il *Liber Finium* del Duecento (ed. Q. Santoli), non ancora consultato.

**Fonti per Pistoia:**

- Quartiere di ogni cappella e divisione dei dintorni per porte: catasto del 1427/30, dalla banca dati.
- Chiese, da dove viene la posizione di ognuna:

| Chiese | Fonte |
|---|---|
| San Paolo, Santa Maria Nuova, San Pier Maggiore, San Jacopo in Castellare, San Prospero, Sant'Andrea, Santa Maria in Borgostrada, Santa Maria in Ripalta, San Bartolomeo, Santa Liberata, San Salvatore, San Zeno, San Giovanni Fuorcivitas, San Giovanni in Corte, San Vitale | [Beni architettonici tutelati](https://www502.regione.toscana.it/geoscopio/servizi/wms/BENI_CULTURALI_E_DEL_PAESAGGIO.htm), Regione Toscana, febbraio 2026: il punto cade sull'edificio vincolato, o a meno di 20 m (San Pier Maggiore) |
| Sant'Ilario, San Leonardo | SIUSA indica l'incrocio: [via del Presto e via Bracciolini](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8452), [via San Marco e via degli Argonauti](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8413) |
| San Michele in Cioncio, Santa Maria Presbiteri Anselmi, Santa Maria Maggiore (Cavaliera), Sant'Anastasio, Santa Maria Maddalena al Prato, San Piero in Strada, Santa Maria Forisportam | F. Tolomei, [*Guida di Pistoia*](https://archive.org/details/guidadipistoiape00tolo), 1821: presso piazza dello Spirito Santo, oltre via degli Orafi, accanto al Palazzo comunale, in piazza della Sala, di fronte a San Francesco, a Porta Lucchese. Per l'ultima, demolita nel Cinquecento, la [Treccani](https://www.treccani.it/enciclopedia/pistoia_%28Enciclopedia-dell'-Arte-Medievale%29/): il punto è la Madonna dell'Umiltà |
| San Matteo, San Marco, San Piero in Cappella, Santa Maria in Torre | Solo Wikidata: non è stata trovata una fonte migliore per il punto. Gualtieri (n. 63) mette San Matteo in Porta Caldatica, come il catasto; Leporatti dice Santa Maria in Torre «difficilmente localizzabile» |

- Mura e strade: OpenStreetMap.
- Nomi antichi e parrocchie: SIUSA, Sistema informativo unificato per le Soprintendenze archivistiche, schede [San Michele Arcangelo in Piazza](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8310) (per il nome Cavaliera), [Sant'Andrea](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8415), [Sant'Ilario](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8452), [San Leonardo](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8413), [San Michele in Cioncio](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8421), [Santa Maria a Ripalta](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8412), [Santa Maria in Borgo Strada](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8418), [Santa Maria Presbiteri Anselmi](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8420).
- Mura e porte: S. Leporatti, [*La costruzione della città medievale*](https://amsdottorato.unibo.it/id/eprint/5968/1/leporatti_silvia_tesi.pdf), tesi di dottorato, Università di Bologna, 2013; P. Gualtieri, [*Pistoia nei secoli XII-XIII*](https://flore.unifi.it/retrieve/e398c378-cbb2-179a-e053-3705fe0a4cff/gualtieri%2022.pdf), tesi di dottorato, Università di Firenze, 2010.
- Comuni della campagna sotto le porte nel *Liber Focorum* del Duecento: M. Ronzani, «L'inquadramento pastorale della diocesi di Pistoia nei secoli XI-XIII», in *Il territorio pistoiese dall'alto Medioevo allo Stato territoriale fiorentino*, a cura di F. Salvestrini, Pistoia, 2004.
- Origine di Sant'Anastasio, San Bartolomeo e San Pier Maggiore: A. Fabbri, [«Chiesa e vita religiosa nel territorio pistoiese tra l'XI e l'inizio del XII secolo»](https://doi.org/10.36253/979-12-215-0335-7.06), 2024.

Da consultare, nel *Bullettino Storico Pistoiese* ([indice](https://www.societapistoiesestoriapatria.it/wp-content/uploads/2026/08/indice-generale-2026.pdf)): A. Cecchi e M. Innocenti, «Schede di toponomastica urbana» I-VIII, divise per quartiere (XCII-XCIX); F. Rauty, «La chiesa ed il quartiere di San Matteo» (CI, p. 117); «Un gruppo di pergamene della chiesa di San Michele in Bonaccio» (CIII, p. 129).

Lo stemma «a scacchi d'argento e rossi» è quello dello [Statuto del Comune](https://dait.interno.gov.it/documenti/statuti/statuto-comune-pt-pistoia.pdf); il numero degli scacchi e la forma dello scudo sono una scelta grafica.

**Aggiungere una città** divisa in quartieri con le cappelle sotto, come Pisa e Pistoia: serie e quartieri in `mappa.service.ts` (`componiPerQuartiere`), il campo in `MappaLuoghi`, i dati in `lib/cappelle.ts` (`CITTA_A_CAPPELLE`) e `lib/citta.ts`, i testi in `PannelloCappelle.messages.ts` e `MappaPage.messages.ts`.

**Aggiungere una città** le cui zone sono già luoghi del database, come Volterra, San Miniato e Prato: i suoi dati in `lib/zone.ts` (`CITTA_A_LUOGHI`) e `lib/citta.ts`, i testi in `PannelloZone.messages.ts` e `MappaPage.messages.ts`. Pannello (`PannelloZone.tsx`), disegno e URL sono comuni.

**Fuochi di un luogo** (`MenuMappa`, `ElencoFuochi`, `hooks/useFuochiSoggetto.ts`). Il clic destro, o la pressione lunga, su un cerchio, un gonfalone, un quartiere di Pisa o di Pistoia, una contrada di Volterra, un terziere di San Miniato o una porta di Prato apre un menu con due voci: **Mostra i fuochi qui** e **Apri nella Consultazione**. La prima elenca le famiglie nel pannello senza lasciare la mappa, 20 alla volta (`fetchFuochi`), con ricerca per nome, ordine per nome o imponibile e la stessa scheda della tabella (`SchedaFuoco`). La seconda apre la Consultazione con i filtri del luogo già impostati; «indietro» riporta alla scheda. Da tastiera si parte dal pulsante **Mostra i fuochi** della scheda. I filtri attivi della mappa restano validi (`ricercaDelSoggetto`). Se il luogo non ha `filtro`, il menu offre solo la scheda.

### 6.12 Pannello della redazione (`pages/AdminPage.tsx`, `features/admin`)

Si entra con il token personale ([Backend e API](backend.md), § 6.4). Se l'accesso scade o è revocato mentre si lavora, la prima richiesta rifiutata riporta alla pagina di accesso.

Quattro sezioni in un menu a sinistra (in alto sul telefono), scelte con `?sezione=`: **Segnalazioni**, **Statistiche** e, solo per gli admin, **Redattori** e **Sistema**. Il pannello nasconde le sezioni, ma è il server a proteggerle. `Pagina.tsx` dà alle ultime tre la stessa cornice.

**Segnalazioni**

- **Elenco** a sinistra: schede per stato con i conteggi, tipo, ricerca nel testo o per numero. Le segnalazioni identiche ancora aperte sono una riga sola («3 uguali»). Filtri e segnalazione aperta stanno nell'URL.
- **Dati modificati** (`Modifiche.tsx`), accanto agli stati: ogni correzione con valore prima e dopo, redattore, data, motivo e provenienza: **Modifica a mano**, il numero della segnalazione o **Correzione del sito**.
- **Dettaglio** a destra: valore sul sito adesso, proposta, note, email e immagine di chi segnala, copie con il motivo e la data di ciascuna (`Copie.tsx`), decisioni precedenti e nota interna. Accanto è già aperta la carta della segnatura proposta, o quella del campione per gli altri tipi, con `ArchivioViewerModal` in modalità `inline`.
- **Più redattori insieme.** Elenco e dettaglio si rileggono ogni 10 secondi, solo con la scheda del browser in vista. La nota che si sta scrivendo non viene toccata; se nel frattempo un altro l'ha cambiata, il pannello lo dice.
- **Dopo una decisione** si passa alla segnalazione seguente, saltando le copie chiuse insieme (`prossima.ts`).
- Accettare una segnatura la pubblica; per gli altri tipi registra la decisione, e il dato si cambia con **Modifica i dati**.

**Correggere dal sito** (`ModificaFuoco`). Chi è collegato vede **Redazione** nel menu e **Modifica i dati** in ogni scheda del fuoco; dal pannello **Vai al sito** e **Apri la scheda sul sito** (`/?fuoco=<id>`, che mostra quel fuoco solo, già aperto) portano nella direzione opposta. Il modulo si carica solo all'apertura, manda i soli dati cambiati con il valore di partenza ([Backend e API](backend.md), § 6.6) e chiede il motivo. Ricalcola l'imponibile quando si cambiano fortune o deduzioni, se per quel fuoco valeva fortune meno deduzioni. Volume e foglio hanno la sigla fissa, «v.» e «c.» (`siglaCampo` in `campi.ts`), e accettano solo cifre, come nel modulo di segnalazione. Il segno `catasto-redazione` in `localStorage` evita che ogni visitatore chieda al server se è un redattore: non dà alcun diritto.

**Statistiche** (`Statistiche.tsx`, `Grafici.tsx`, `periodi.ts`): periodo di 7, 30, 90 giorni o un anno; visite in colonne per giorno, settimana o mese, leggibili anche da tastiera e in tabella; cifre d'uso con la variazione, solo se la raccolta copre anche il periodo precedente; lavoro della redazione; dati da completare. Grafici in HTML e CSS, senza librerie, con un solo colore (`--chart-1`).

**Redattori** (`Redattori.tsx`): aggiunta, modifica, token nuovo, sospensione, eliminazione di chi non ha mai lavorato e storia. Le conferme si aprono nella riga. Il token si vede una volta sola.

**Contatori del sito** (`features/visite`). `conta()` tiene gli eventi in memoria e li manda quando la pagina passa in secondo piano; solo dal sito pubblicato e mai dal browser di un redattore. Una ricerca conta quando ci si ferma due secondi, con i soli campi usati; la pagina Informazioni dice che cosa si conta e come si stimano i visitatori, e va aggiornata se cambia l'elenco o la stima ([Backend e API](backend.md), § 6.7).

Le richieste del pannello usano percorsi relativi, mai `VITE_API_URL`, perché il cookie parte solo verso la stessa origine. In sviluppo `vite.config.js` inoltra `/api/admin` alla porta 3005.

---

## 7. Lingua dell'interfaccia

Il pulsante **EN/IT** nell'header cambia la lingua del sito; la scelta resta in `localStorage` (`lang`) e, alla prima visita, segue la lingua del browser (italiano se il browser è italiano, altrimenti inglese).

- Nucleo in `src/i18n/`: `LanguageProvider` (in `Providers`), `useLanguage()`, `useT(messages)`; fuori da React `translate()` e `getLang()`.
- Ogni componente tiene i testi in un `X.messages.ts` accanto al codice, con `defineMessages({ it, en })`: TypeScript segnala le chiavi inglesi mancanti.
- Le etichette dei campi e degli operatori del registry (`@catasto/shared`, che resta in italiano) si mostrano con `fieldLabel()` / `operatorLabel()`.
- I valori delle tabelle di lookup (mestieri, casa, bestiame, ...) li traduce il backend: `apiRequest` aggiunge `?lang=en` e al cambio lingua la cache di TanStack Query viene invalidata. Luoghi e nomi di persona non si traducono. Vedi [Backend e API](backend.md), sezione Traduzioni.

---

## 8. Tema e stile

- Token di colore definiti in `src/index.css` (`:root` e `.dark`) ed esposti a Tailwind v4 con `@theme`; variante `dark` basata sulla classe `.dark` su `<html>`.
- `useDarkMode` legge `localStorage.theme`, altrimenti `prefers-color-scheme`; `public/theme-init.js` applica la classe prima del primo paint per evitare lampeggi.
- Carattere: **Ysabeau Office** (pacchetto `@fontsource-variable/ysabeau-office`) per tutta l'interfaccia.
- `prefers-reduced-motion` è rispettato globalmente.

---

## 9. Configurazione, build e deploy

### 9.1 Comandi

| Comando (in `frontend-catasto/`) | Effetto |
|---|---|
| `npm run dev` | server Vite su `http://localhost:5173` |
| `npm run build` | bundle in `dist/` |
| `npm run preview` | serve la build |
| `npm run lint` | ESLint, con la configurazione condivisa `eslint.config.base.mjs` della root, zero warning ammessi |
| `npm test` | Vitest (ambiente node; jsdom nei test di componenti e hook) |

### 9.2 Variabili

Solo `VITE_API_URL` (facoltativa, letta a build time).

### 9.3 Docker

Immagine unica (`Dockerfile` nella radice): il backend serve anche la build del frontend (`backend-catasto/src/static.ts`, attivo quando `STATIC_DIR` è impostata). Fallback SPA su `index.html` per ogni GET fuori da `/api` e `/health`; `/assets/` con cache immutabile di un anno (un asset mancante è un 404); `index.html` e gli altri file statici con `no-cache`; compressione e limite del body li applica già Express.

### 9.4 Header di sicurezza

`FRONTEND_SECURITY_HEADERS` in `backend-catasto/src/static.ts` (gli stessi di `vercel.json`): CSP `default-src 'self'; script-src 'self'; img-src 'self' data: https:; connect-src 'self'; frame-ancestors 'none'…`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP. Sulle risposte del frontend sostituiscono quelli di helmet, la cui CSP di default contiene `upgrade-insecure-requests`. HSTS va configurato sul terminatore TLS.

### 9.5 Vercel

`vercel.json`: stesse intestazioni con `connect-src 'self' https:`. Il backend gira nello stesso progetto come Vercel Function (`api/index.js`, che esporta l'app Express di `backend-catasto/src/app.ts`, compilata in `server/app.mjs` da `npm run build:api`): i rewrite mandano `/api/*` e `/health` alla funzione, tutto il resto a `index.html`. Frontend e API stanno sullo stesso dominio, quindi `VITE_API_URL` va lasciata vuota (o rimossa) e `CORS_ORIGIN` non serve.

Impostazioni del progetto Vercel: Root Directory `frontend-catasto`, framework Vite, opzione "Include files outside the Root Directory" attiva (è il default). Variabili d'ambiente (Production): `DB_HOST`, `DB_PORT` (4000 per TiDB Cloud), `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL=true`, `TRUST_PROXY=1`, `SHARED_STATE=mysql` e `SEGNALAZIONI_SALT`. Ogni istanza della funzione apre al massimo 5 connessioni al DB (`DB_CONNECTION_LIMIT` per cambiarlo). Senza `SHARED_STATE=mysql` il rate limit è in memoria e vale per singola istanza.

---

## 10. Test

### 10.1 Test unitari

Test unitari sulla logica pura in `features/catasto/lib/`:

- `archivio.test.ts`: scelta della parte del volume, ricerca della carta, URL IIIF;
- `segnatura.test.ts`: parsing delle segnature della portata;
- `simple-filters.test.ts`: conversione dei filtri in parametri;
- `formato.test.ts`: fiorini, età e località con dati assenti;
- `query-ast-validate.test.ts`: validazione strutturale dei link condivisi, limiti di profondità, `pruneAst` tollerante;
- `saved-queries.test.ts`: generazione degli id anche fuori da HTTPS.

### 10.2 Test di componenti e hook

Con Testing Library, in jsdom (dichiarato in testa al file con `// @vitest-environment jsdom`; `src/test/setup.ts` fissa la lingua italiana e smonta il DOM dopo ogni test, `src/test/render.tsx` fornisce i provider dell'app):

- `CatastoRow.test.tsx`: la riga non è focalizzabile, si apre dal pulsante con `aria-expanded`/`aria-controls`, il visore non espande la riga, i valori assenti non diventano 0;
- `Pagination.test.tsx`: comandi disabilitati ai bordi e durante il caricamento, cambio pagina solo su Invio;
- `useCatastoFilters.test.tsx`: cascata geografica, ordinamento, AST eseguibile, apertura da link `#q=`;
- `glossary.test.ts`: una decisione nel glossario per ogni campo del registry, voci complete in IT/EN;
- `GlossaryTerm.test.tsx`: descrizione sempre collegata, apertura al focus, Esc con focus restituito, tocco senza propagare il clic alla riga;
- `GuidedTour.test.tsx`: apertura alla prima visita, percorso completo, Salta ed Esc ricordati, riapertura dal pulsante;
- `GlossarioPage.test.tsx`: un'ancora per ogni voce, l'indice e le sezioni per tema;
- `compare-selection.test.ts` e `compare-format.test.ts`: serializzazione e parsing del link `#confronta=`, id non validi, limite di cinque, `sessionStorage` alterato, differenze con dati assenti;
- `Compare.test.tsx`: caselle e barra, apertura da due fuochi, colonne e differenze, link con id inesistenti, limite di cinque, Esc e Svuota;
- `StatsPanel.test.tsx`: barre di "Altro" e "Non indicato", raggruppamento dei fuochi numerosi, tabella economica con valori non calcolabili, tabelle dei dati, errore con Riprova;
- `Tabs.test.tsx`: una sola scheda tabulabile, frecce, Home e Fine;
- `ExportMenu.test.tsx`: apertura e chiusura con Esc, due file per CSV con i parenti, un file per XLSX, messaggio del server oltre il tetto.

### 10.3 Client API

`api/client.test.ts` verifica il nome del file da `Content-Disposition` e gli errori di `apiDownload`.

---

## 11. Limiti noti

I problemi emersi dalla revisione di settembre 2026 sono stati corretti (storico in [Revisione del codice](revisione-codice.md)). Restano aperti due miglioramenti di accessibilità:

- le righe della tabella sono focalizzabili e contengono pulsanti (elementi interattivi annidati);
- alcune icone accanto a un'etichetta visibile non hanno `aria-hidden`.

---

## 12. Riferimenti e fonti

- Herlihy, David, e Christiane Klapisch-Zuber. *Les Toscans et leurs familles. Une étude du catasto florentin de 1427*. Paris: Presses de la Fondation nationale des sciences politiques – Éditions de l'EHESS, 1978.
- Dati digitalizzati: ACRH, <https://journals.openedition.org/acrh/7458>.
- Immagini: Archivio di Stato di Firenze, Portale Archivi Nazionali, servizio IIIF (visore delle carte, §6.10).
- W3C, *Web Content Accessibility Guidelines (WCAG) 2.1*, livello AA (§2.1).

---

## 13. Registro delle modifiche

| Versione | Data | Autore | Descrizione |
|---|---|---|---|
| 1.x | — | — | Versioni precedenti, senza registro |
| 2.0 | 2026-10-29 | Pasquale Ruotolo | Riscrittura secondo CAT-DOC-00 e traduzione inglese |
| 2.1 | 2026-11-01 | Pasquale Ruotolo | nginx sostituito dal backend nell'immagine Docker; API su Vercel nello stesso progetto |
| 2.2 | 2026-11-01 | Pasquale Ruotolo | Vercel Function: backend compilato in `server/app.mjs` (`build:api`) |
| 2.3 | 2026-11-01 | Pasquale Ruotolo | Pagina Mappa nel menu, ricerca avanzata e luogo dall'URL, collegamenti dalla Consultazione e dalla scheda del fuoco, segnalazione di localizzazione errata |
| 2.5 | 2026-12-23 | Antonio Orfitelli | Età codificate nella fonte scritte per esteso nella scheda e nel confronto, voce «Età» nel glossario |
| 2.6 | 2026-12-23 | Antonio Orfitelli | Mappa: Firenze per gonfalone, menu del luogo ed elenco dei fuochi nel pannello (§ 6.11) |
| 2.7 | 2026-12-23 | Antonio Orfitelli | Mappa: confini dei gonfaloni di Firenze (§ 6.11) |
| 2.8 | 2026-12-23 | Antonio Orfitelli | Mappa: Pisa per quartiere (§ 6.11) |
| 2.9 | 2026-12-23 | Pasquale Ruotolo | Mappa: Volterra per contrada (§ 6.11) |
| 2.10 | 2026-12-23 | Pasquale Ruotolo | Mappa: San Miniato per terziere, pannello comune alle città le cui zone sono luoghi (§ 6.11) |
| 2.11 | 2026-12-26 | Antonio Orfitelli | Mappa: Prato per porta (§ 6.11) |
| 2.12 | 2026-12-26 | Antonio Orfitelli | Mappa: Pistoia per quartiere, pannello comune a Pisa e Pistoia (§ 6.11) |
| 2.13 | 2026-12-26 | Antonio Orfitelli | Mappa: limiti sulla Toscana (§ 6.11) |
| 2.14 | 2026-12-26 | Antonio Orfitelli | Mappa: switch fra fuochi e bocche (§ 6.11) |
| 2.15 | 2026-12-26 | Antonio Orfitelli | Mappa: switch fra fuochi e bocche su una riga sola (§ 6.11) |
| 2.16 | 2026-12-26 | Antonio Orfitelli | Mappa: zoom più vicino e nome scritto sul luogo aperto dalla scheda del fuoco (§ 6.11) |
| 2.17 | 2026-12-27 | Pasquale Ruotolo | Pannello della redazione `/admin` (§ 3, § 6.12) |
| 2.18 | 2026-12-27 | Pasquale Ruotolo | Segnalazioni: ogni dato della scheda, email obbligatoria, immagine (§ 6.11); pannello: copie raggruppate, aggiornamento automatico, modifica dei dati anche dal sito (§ 6.12); Vercel senza variabili di FormSubmit (§ 8) |
| 2.19 | 2026-12-27 | Pasquale Ruotolo | Pannello: **Dati modificati** (§ 6.12); sigle fisse «v.» e «c.» per volume e foglio (§ 6.11, § 6.12) |
| 2.20 | 2026-12-27 | Antonio Orfitelli | Glossario per tema, voci nuove e suggerimenti in tutti i filtri (§ 6.5) |
| 2.21 | 2026-12-27 | Pasquale Ruotolo | Pannello: menu delle sezioni, **Statistiche**, **Redattori**, **Sistema** (§ 6.12); contatori delle visite |
| 2.22 | 2026-12-27 | Pasquale Ruotolo | Redattori: pulsante **Elimina** (§ 6.12); quote mai arrotondate a 100% |
| 2.23 | 2026-12-27 | Pasquale Ruotolo | Informazioni: nota sulle statistiche di utilizzo (§ 6.12) |
| 2.24 | 2026-12-27 | Pasquale Ruotolo | Informazioni: la nota descrive la stima dei visitatori (§ 6.12) |
