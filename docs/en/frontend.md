# Frontend

🇮🇹 [Italiano](../frontend.md) · 🇬🇧 **English**

| Field | Value |
|---|---|
| Identifier | `CAT-DOC-04` |
| Version | 2.24 |
| Date | 2026-12-27 |
| Status | Approved |
| Classification | Public |
| Owners | Antonio Orfitelli, Pasquale Ruotolo |
| Language | English (translation; the Italian text prevails) |
| Reference text | [Frontend](../frontend.md) |
| Related documents | [CAT-DOC-00 Documentation standard](../standard-documentale.md) · [CAT-DOC-01 Installation and deployment](installation.md) · [CAT-DOC-02 Architecture and data model](architecture.md) · [CAT-DOC-03 Backend and API](backend.md) · [CAT-DOC-05 Use cases](use-cases.md) · [CAT-DOC-06 Code review](code-review.md) · [Repository readme](../../README.en.md) |

---

## 1. Purpose and audience

This document is for developers working on the interface of the Florentine Catasto of 1427/30 portal (`frontend-catasto/`) and for those who configure and deploy it. It describes pages, code structure, data flow, features, language, theme, build, deployment, tests and known limitations. The APIs used by the interface are described in [Backend and API](backend.md), the overall picture and the data model in [Architecture and data model](architecture.md), the users' journeys in [Use cases](use-cases.md).

---

## 2. Overview

### 2.1 Technologies

A **React 18 + TypeScript** application built with **Vite 7**, styled with **Tailwind CSS v4**, with data through **TanStack Query 5** and routing with **React Router 7**. Interface in Italian and English (§7), light and dark theme (§8), accessibility target WCAG 2.1 AA.

### 2.2 Provenance of the data shown

In line with the [documentation standard](../standard-documentale.md) (§5.6), the interface shows data at three levels of provenance:

| Level | In the interface |
|---|---|
| **Source datum** | Fields of the *fuochi* (households) and of the family members (Herlihy–Klapisch-Zuber research, ACRH digitisation), reference to the *campione* (official register: volume and folio), folio images from the IIIF service of the Archivio di Stato di Firenze |
| **Contributed datum** | *Portata* (declaration) shelfmark, shown only after verification by the editorial team (§6.4, §6.11) |
| **Derived datum** | Statistics, means and medians, differences in the comparison, English translations of values (supplied by the backend), orderings |

A datum missing from the source stays missing in the interface too: it does not become 0, produces no difference in the comparison and appears as "—" in the statistics (§6.6, §6.8, §10.2). Economic values are in florins (fl.), as in the source data.

---

## 3. Pages

| Path | Component | Content |
|---|---|---|
| `/` | `pages/HomePage.tsx` | Main application (Browse): side index, simple/advanced search, table and statistics, pagination, folio viewer, user reports, export, comparison |
| `/banco` | `pages/BancoPage.tsx` | Workbench: query as a sentence, chosen columns, charts on the results, collections, dense table (lazy) |
| `/informazioni` | `pages/InfoPage.tsx` | Project description and credits (lazy-loaded) |
| `/glossario` | `pages/GlossarioPage.tsx` | Terms of the *catasto* with their definitions, one anchor per entry (lazy) |
| `/contatti` | `pages/ContattiPage.tsx` | Email addresses and link to the repository (lazy) |
| `/mappa` | `pages/MappaPage.tsx` | Prototype of the household map: one circle per place (Leaflet, OpenStreetMap or Inghirami's map from the Regione Toscana WMS as background), coloured by position certainty or by indicator (average taxable assets, trade, migration, members per household), household threshold, place card, keyboard-accessible list of the main places. The search comes from the URL (`features/mappa/lib/ricerca.ts`): simple search filters in the query string (`/mappa?mestiere=3`), advanced search in the fragment (`/mappa#q=…`, same encoding as shared links); data from `GET /api/mappa/luoghi` or `POST /api/mappa/query`. `?luogo=<id_registrazione>` opens the place card and centres the map (a note appears if the place is not located). The card lets users report a wrong location (§ 6.11). **Map** entry in the menu (lazy) |
| `/admin` | `pages/AdminPage.tsx` | Editors' panel (§ 6.12): Italian only, `noindex`, not linked from the site (lazy) |

`FilterProvider` wraps the router: filters stay set when moving from one page to another. `CompareProvider` (the selection of *fuochi*) and the comparison view sit in `App.tsx` above the routes: a selection made in Browse also applies in the Workbench.

---

## 4. Code structure

```
frontend-catasto/
├── index.html                 # lang="it", loads public/theme-init.js before paint
├── public/theme-init.js       # applies the saved theme (separate file: the CSP forbids inline scripts)
├── vercel.json                # static deployment alternative
└── src/
    ├── main.tsx · App.tsx     # bootstrap, routes, lazy loading
    ├── providers/Providers.tsx# QueryClient (retry 1, no refetch on focus)
    ├── context/FilterContext.tsx
    ├── api/
    │   ├── client.ts          # apiRequest, apiDownload, base URL, user-facing error messages
    │   └── catastoService.ts  # all backend calls
    ├── hooks/
    │   ├── useCatastoFilters.ts   # filter state, AST, sorting, shared links
    │   ├── useCatastoData.ts      # paginated table + family members of the open row
    │   ├── useCatastoSidebar.ts   # progressively loaded index
    │   ├── useDebouncedValue.ts · useDarkMode.ts · useMediaQuery.ts · useModal.ts
    ├── components/
    │   ├── layout/            # Header, Footer, Sidebar (virtualised list)
    │   └── common/            # CustomAutocomplete, CustomNumberInput, Spinner
    ├── features/
    │   ├── catasto/
    │   │   ├── components/    # FilterPanel, AdvancedSearchPanel, QueryBuilder,
    │   │   │                  # CatastoTable, CatastoRow, Pagination, ArchivioViewerModal,
    │   │   │                  # ExportMenu
    │   │   └── lib/           # pure, tested logic
    │   │       ├── simple-filters.ts   # simple filters → query parameters
    │   │       ├── query-ast-utils.ts  # pruneAst: removes incomplete conditions
    │   │       ├── query-describe.ts   # AST → readable sentence (describeQuery from @catasto/shared)
    │   │       ├── download.ts         # saves a Blob as a file
    │   │       ├── query-share.ts      # AST ⇄ #q=… link
    │   │       ├── saved-queries.ts    # queries saved in localStorage
    │   │       ├── archivio.ts         # two-part volumes, folio lookup, IIIF URLs
    │   │       └── segnatura.ts        # shelfmark parser (from @catasto/shared)
    │   ├── admin/             # /admin panel: api.ts, prossima.ts, components/
    │   └── segnalazioni/
    │       ├── components/SegnalazioneModal.tsx
    │       ├── components/SegnalazioneLuogoModal.tsx
    │       └── api/create-segnalazione.ts
    └── pages/
```

Shared rules and types (queryable fields, operators, AST limits, shelfmark parser) come from `@catasto/shared`, which Vite imports directly from source (`packages/shared/src`).

Other modules mentioned in this document: `features/glossary`, `features/tour`, `features/compare`, `features/banco`, `components/common/Tabs.tsx`, `api/fuochi-by-ids.ts`, `src/i18n/`.

---

## 5. State and data flow

### 5.1 Diagram

```mermaid
flowchart TD
    subgraph UI
      FP[FilterPanel<br/>simple search]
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
    SB -->|click: page = index/50| TB
    TB --> VM
    TB --> SM
    CD --> SVC
    CS --> SVC
    VM --> SVC
    SM --> SVC
    SVC -->|HTTP| API[(Backend /api)]
```

### 5.2 Rules

- **`useCatastoFilters`** holds the simple filters, the sorting, the advanced mode, the AST being edited and the "pruned" AST (`queryAst`, without incomplete conditions). It produces a single `searchParams` object.
- **Debounce**: the whole `searchParams` is delayed by 350 ms, so typing, menus and sorting produce a single request.
- **Exclusive modes**: in advanced search the AST *replaces* the simple filters (it does not combine with them).
- **Table** (`useCatastoData`): React Query key `["catastoData", search, page]`, 50 rows per page, `keepPreviousData` while changing page. Only one row open at a time; family members are loaded only when the row is opened (10 min cache).
- **Index** (`useCatastoSidebar`): blocks of 1000 entries with infinite scroll; each new search cancels the previous one.
- **URL**: the only state in the URL is the `#q=` (shared search) and `#confronta=` (shared comparison) fragments, read once at start-up and then removed.

### 5.3 Backend calls

| Function | Endpoint | When |
|---|---|---|
| `fetchFuochi(search, "table")` | `GET /api/catasto` or `POST /api/catasto/query` | simple / advanced search |
| `fetchFuochi(search, "sidebar")` | `GET /api/catasto/sidebar` or `POST /api/catasto/query` (`view: "sidebar"`) | index |
| `fetchParenti(id)` | `GET /api/parenti/:id` | opening a row |
| `fetchFilterOptions(geo)` | `GET /api/filters?serie=&quartiere=&piviere=` | start-up and change of geographic level |
| `fetchManifest(id)` | `GET /api/catasto/manifest/:id` | opening the folio viewer |
| `createSegnalazione(body)` | `POST /api/segnalazioni` | sending a user report |
| `fetchFuochiByIds(ids)` | `GET /api/catasto/fuochi?ids=` | comparison selection (`api/fuochi-by-ids.ts` splits long lists into blocks) |
| `fetchSuggest(q)` | `GET /api/catasto/suggest?q=` | "Find and add" in the Workbench |
| `fetchStats(search)` | `GET /api/catasto/stats` or `POST /api/catasto/query/stats` | **Statistics** tab open |
| `downloadExport(search, opzioni)` | `GET /api/catasto/export` or `POST /api/catasto/query/export` | **Export** button |
| `fetchMappaLuoghi({ filtri, ast })` | `GET /api/mappa/luoghi` or `POST /api/mappa/query` | **Map** page |

`api/client.ts` uses `VITE_API_URL`; if it is missing, in production it calls the same origin (`/api`, served by the same process as the site), in development `http://localhost:3005`. 4xx errors show the backend's message, all others a generic message in Italian.

---

## 6. Features

### 6.1 Simple search (`FilterPanel`)

- At the top, the **Simple search | Advanced search** switch and, on the right, **Clear filters**.
- On a single line: **Search person**, **Search place**, **Volume**, and the **More filters** and **Refresh** buttons.
- **More filters** panel (with a counter of active filters):
  - attributes chosen with autocompletion: occupation, employment relation, livestock, immigration, family member's particularity, house;
  - cascading geography **territorial series → quarter → *piviere* (pieve district) → *popolo* (parish)** (changing a level clears the levels below and narrows the options). Here *Serie* is the territorial series (city, *contado*, district), not an archival series;
  - min/max ranges in florins (fl.): *fortune* (property), credit, credit in the Monte, taxable assets, deductions.
- **Clear filters** resets filters, sorting and AST.
- `CustomAutocomplete` is a full ARIA combobox (arrows, Home/End, Enter, Esc, Delete) and shows at most 100 entries at a time.

### 6.2 Advanced search (`AdvancedSearchPanel`, `QueryBuilder`)

- **All** (AND) / **At least one** (OR) groups, with **Exclude** (NOT) and nesting up to 5 levels.
- Each condition: field → operator compatible with the type → value (text, number, range, single or multiple choice).
- Natural-language **preview**, for example (illustrative): *Show households where Occupation equals "Lanaiolo" and (Fortune greater than 1000 or House equals "Propria")*.
- **Saved filters**: in `localStorage` (`catasto.savedQueries.v1`, max 50, name max 60 characters); same name = overwrite. They stay on the device; entries with an invalid structure are discarded.
- **Share link**: copies `https://…/#q=<base64url of the AST JSON>` (max 2000 characters). The `#` fragment never reaches server logs. Whoever opens the link lands directly in advanced search; a link with a malformed query is ignored.

### 6.3 Side index (`Sidebar`)

Virtualised list (name + occupation) of the *fuochi* in the current search. Clicking an entry moves the table to the matching page (`indice / 50 + 1`). Open by default on desktop, overlaid on mobile.

### 6.4 Table and household record (`CatastoTable`, `CatastoRow`)

- Desktop (≥ 1024 px): table with the columns **Head of household**, **Place**, **Summary data**, **References**, sortable (except References) with `aria-sort`. Mobile: cards.
- **References**:
  - ***Campione*** "Vol. X c. Y" (volume and folio of the *campione*, a source datum; as a shelfmark `ASFi, Catasto, <volume>, c. <n><r|v>`): opens the folio viewer if the volume is digitised;
  - ***Portata***: appears when the editorial team has published the shelfmark (contributed datum); opens the folio viewer if that volume is digitised too.
- **Open row**:
  - *Economic details*: credit, credit in the Monte, *fortune*, deductions, taxable assets in florins; livestock, immigration, employment relation, particularities;
  - *Household composition*: kinship, sex, age, marital status, particularities of each member. `eta()` in `formato.ts` spells out the ages coded in the source: 0 "under 1 year", 81 "79 or 81", 91 "89 or 91", 99 "99 or over" (in the comparison too);
  - **Report an error** action and, if the *portata* is missing, **contribute** its shelfmark.

### 6.5 Glossary and contextual help (`features/glossary`, `features/tour`)

- **Glossary as a single source of truth**: `src/i18n/glossary.ts` (term, short and, where needed, extended definition, in Italian and English). The definitions follow the glossary in [Architecture and data model](architecture.md) and must be reviewed by the authors before entries are added: a term without a verified definition does not go in. `FIELD_TERMS` states, for **every** field of `FIELD_REGISTRY`, which entry explains it (`null` = no technical term or no verified definition); a test fails if a new field has no decision. The same glossary is aligned with the controlled terminology of the [documentation standard](../standard-documentale.md) (§6).
- **Hints** (`GlossaryTerm`): an "i" button next to labels in the table (Head of household → head of household, References → *campione*), in the household record (economic data), in the filters (all except the person and place searches), in the QueryBuilder (chosen field) and in the statistics table. It opens on mouse hover, focus and tap; Esc closes it and returns focus; the definition is always linked through `aria-describedby`; the popover (in a portal, so the table does not clip it) contains the **Read more in the glossary** link to the glossary entry. It sits next to the controls, never inside another button or a `<label>`.
- **`/glossario` page**: all entries divided into the themes of `GLOSSARY_THEMES`, each with the anchor `#termine-<id>` (scrolled into view and focused on arrival) and an initial index, also by theme. Linked from the footer.
- **Guided tour** (`GuidedTour`): five steps (search, household record, folio viewer, user report, comparison/export/statistics) in a modal window. It opens by itself on the first visit to the home page, but not over a shared link; closing it in any way (Skip, Esc, Got it) marks it as seen in `localStorage` (`catasto.tour.v1`); the **Guide** button in the header reopens it.

### 6.6 Selecting and comparing households (`features/compare`)

- A small, text-less **Select** checkbox on every row and card, in Browse and in the Workbench: up to `SELECTION_MAX_FUOCHI` (500) *fuochi* can be chosen, even from different pages or searches. The selected row has a lightly tinted background and a rule on the left.
- **Selection bar** at the bottom, with only a top rule. It starts **collapsed** to a thin line, "N households selected ▴ · Export selected · Compare side by side", so ticking a row does not cover the page; the count (a button with `aria-expanded`) opens it: "N households selected ▾ Name ×, Name ×, and N more · Add to a collection · Export selected · Deselect · Compare side by side". **Compare side by side** is active for 2 to 5 *fuochi* (`COMPARE_MIN_FUOCHI`/`COMPARE_MAX_FUOCHI`); **Export selected** downloads a CSV with the `ids` filter; **Add to a collection** opens a small panel with the existing collections and the name of a new one. A spacer keeps the bar from covering the bottom of the page.
- **Comparison view** (modal window with `useModal`: Esc, focus trapped and returned): on desktop a table with one column per *fuoco* and row and column headers; on mobile side-by-side cards to scroll. Rows: occupation, employment relation, place, house; *fortune*, credit, credit in the Monte, taxable assets and deductions (in florins) with the difference from the first *fuoco* written in words and with ▲/▼ (never colour alone; with a missing datum, no difference); recorded members, ages and marital status of the family members; reference to the *campione* with **Open the folio** in the folio viewer.
- **State**: the selection (ids) is kept in `sessionStorage` (`catasto.compare.v1`) and lasts for the session, together with a copy of the rows chosen from the table (`catasto.compare.rows.v1`). *Fuochi* without a copy (shared link, collection put into the selection) are requested once from `GET /api/catasto/fuochi?ids=` in blocks of 50 and become copies; while the view is open the same *fuochi* are reloaded in the active language. If the endpoint does not respond (for example a frontend preview connected to a backend not yet updated) the copies are enough, and the error appears only for *fuochi* that have neither source.
- **Shared link** `#confronta=12,345,678` (illustrative ids; **Copy link** button in the view): reopens the same selection, and the comparison if there are 2 to 5 *fuochi*. Invalid or repeated ids are discarded without errors; non-existent ones are removed after the server responds, with a notice in the bar and in the live region. On load the parameter is removed from the fragment, leaving the rest (e.g. `#q=`).

### 6.7 Workbench (`pages/BancoPage.tsx`, `features/banco`)

- **Query**: the same AST as the advanced search in Browse (`FilterContext`), hence the same results for the same query. It reads as a sentence ("Households where territorial series is City and occupation is lanaiolo", from `describeNode`; illustrative example), with "+ condition", "Edit as AND/OR groups" (opens `QueryBuilder`), "Save the query" (`saved-queries.ts`) and "Copy link" (`#q=`). Editing it here also switches Browse to advanced search.
- **Find and add** (`FinderPanel`): to put *fuochi* into a collection or into the selection without changing the query. The **Search** tab is a box (ARIA combobox) that queries `GET /api/catasto/suggest` while typing (200 ms pause): head of household, occupation, *popolo*, quarter, *piviere*, `#numero` or `vol. 79 c. 12`. `/` from anywhere on the page moves to the box, ↑↓ scroll, Enter adds (and never removes), Esc closes; a click on an entry already in removes it. The **Paste a list** tab reads numbers from any text (`paste-ids.ts`), checks them with `fetchFuochiByIds` and states, before adding, how many are new, already in, repeated, over the limit or non-existent. **Destination** chooses between the selection, a collection or "+ new collection…" (`add-target.ts`, same operations for both); it is remembered on the device (`catasto.banco.destinazione.v1`; the first time, the most recent collection if there is one) and opening a collection makes it the destination. Additions and removals, from here, from the table and from the collection panel, go through `useTargetActions` and end in a notice at the bottom (`UndoToast`) with **Undo**, which also restores the previous order.
- **Table | Charts**: a switch next to "Results", remembered on the device (`catasto.banco.vista.v1`).
- **Dense table** (`BancoTable`): 32 px rows, tabular figures right-aligned with thousands separators, lightly tinted alternate rows, sorting from the headers (the columns the backend can sort); at the bottom, the **mean** and **median** of all results, from the statistics (the *bocche*, dependants, from the distribution of members). 25, 50 (default), 100 or 200 rows per page. The "Vol., c." reference opens `ArchivioViewerModal`. The left column follows the "Find and add" destination: **+** adds the *fuoco*, **✓** says it is in and removes it (on hover it becomes **−**), a button with `aria-pressed`; a row that is in it has the tinted background and the rule.
- **Destination panel** (`DestinationPanel`), next to the table: the collection name (renamed in place) or "Selection", how many *fuochi*, the list with the latest added first and "remove", and the actions (collection: Open in the Workbench, Copy the link, Export; selection: Compare side by side, Export). Names are requested from `fetchFuochiByIds` only for the missing ids. Data come from the `banco` view (`fetchFuochi(search, "banco", …)`), which adds *bocche* and mean age.
- **Columns** (`columns.ts`, `ColumnsMenu`): the list comes from `FIELD_REGISTRY` plus four derived columns (*campione*, quarter » *popolo*, *bocche*, mean age); family-member fields remain filters. Each column can be switched on or off and dragged; the ↑↓ arrows do the same from the keyboard. The choice is kept in `localStorage` (`catasto.banco.colonne.v1`), cleaned on read (unknown keys dropped, new columns appended); "reset" returns to the starting set. The head of household cannot be switched off.
- **Charts view** (`ChartsView`, `charts-view.ts`, with the statistics `DistChart`): instead of the table, over the *fuochi* of the **destination** (selection or collection, with the `ids` filter); if the destination is empty, over the **whole catasto**, and the page says so. Data from `GET /api/catasto/stats`. At the top: *fuochi*, relatives, *bocche* per *fuoco*, median taxable assets and share without taxable assets. Charts: taxable assets bands, *bocche*, occupations, quarters, age pyramid (`AgePyramid`) and marital status; each as **bars** or **pie** (a ring with a legend, at most 7 slices by size, the others and "Other" in "Other entries", the not stated hatched and last), chosen per chart or for all with "Shape" and remembered (`catasto.banco.grafici.v1`). **Compare with the whole catasto** (only when the charts are of a selection or a collection) also requests the statistics without filters: a tick on each bar, the share in the legend and in the data table, and the catasto entries missing from the shown *fuochi* appear at zero. Every chart has its own data table.
- **Collections** (`collections.ts`, `CollectionsPanel`): sets of *fuochi* picked by hand, in `localStorage` (`catasto.raccolte.v1`, at most 50). They open in the Workbench (search with the `ids` filter), become the destination with "Add here", are renamed in place (`renameCollection`: no empty or already used names, case-insensitive; Enter saves, Esc cancels), are put into the selection to compare or export them, and are shared with a `/banco#raccolta=<nome>:<id,…>` link that, when opened, saves the collection on the device. Changes go through a `catasto:raccolte` event, so bar and page stay in sync even without `localStorage`.
- **Phone**: a notice says the page is designed for a computer; it remains usable, with the table scrolling sideways.

### 6.8 Statistics (`StatsPanel`)

- **Table** / **Statistics** tabs above the results (ARIA tabs pattern, `components/common/Tabs.tsx`: arrows, Home, End). Statistics load only while their tab is open (`useCatastoStats`, key `["catastoStats", lang, ricerca senza ordinamento]`, i.e. the search without sorting, 60 s) and follow the filters like the table. A click in the side index returns to the table.
- A `404` from the endpoint (backend not yet updated) shows "Statistics not available yet" instead of the generic error; other errors remain with **Retry**. `apiRequest` throws `ApiError` with the HTTP status.
- Content (derived datum): *fuochi*, family members and mean members per *fuoco*; a table of economic measures in florins (present, missing, sum, mean, median, quartiles, minimum, maximum) with an explanation of the measures for students; occupation, quarter, territorial series, number of members and marital status, each as **bars** or **pie** with the same component as the Workbench charts view (`stats/DistChart.tsx`, entries from `stats/chart-items.ts`; the choice is remembered in `catasto.statistiche.grafici.v1`); age pyramid by sex.
- Charts in HTML, without libraries: one data series = one colour (`--chart-1`); the pyramid uses `--chart-1` and `--chart-2` with a legend and headers for both sides. The colour pair is validated (lightness, chroma, colour-blind separation and contrast) on both the light and the dark theme. Each bar shows its value and share alongside; "Other" and "Not stated" have a striped pattern, not just a colour; every chart has its own **data table** in a `<details>`. Measures that cannot be computed show "—" with a text for screen readers.

### 6.9 Export (`ExportMenu`)

- **Export** button next to the number of results: opens a panel (Esc or a click outside closes it) with **CSV** or **Excel (XLSX)** format, CSV separator (semicolon for Excel in Italian, the default in Italian; comma for R, Python and Excel in English) and **Include relatives**.
- The export contains all pages of the search shown in the table (the same `search`, simple or advanced), in the same order. CSV with family members = two files downloaded one after the other (*fuochi* and family members); XLSX = one file with the Info, Fuochi and Parenti sheets.
- The file arrives through `fetch` and is saved with a temporary URL (`lib/download.ts`): this way a `400` (for example beyond the server's row cap) becomes a message in the panel, not an error page. The status ("Preparing the file…", files downloaded) is in a live region.

### 6.10 Folio viewer (`ArchivioViewerModal`)

The folio viewer shows the folios of the *campione* (file: volume; item: folio, recto/verso) from the IIIF images of the Archivio di Stato di Firenze.

```mermaid
flowchart LR
    A[Household row<br/>volume, foglio, codice_archivio] --> B{Two-part volume?<br/>18 29 35 41 46 78 80 125 193}
    B -->|yes| C[id of the part based on the folio]
    B -->|no| D[codice_archivio]
    C --> E[GET /api/catasto/manifest/:id]
    D --> E
    E --> F[findFoglioIndex<br/>label with 4-digit folio, then 245r → 245]
    F -->|found| G[4 folios from the household's one]
    F -->|not found| H[first folio + notice]
```

- IIIF images at 1600 px, at full resolution above 120% zoom; neighbouring folios are preloaded.
- Zoom 20–500% (wheel, buttons, `+`/`-` keys), dragging, pinch and swipe on touch, arrows to change folio, **Fit** to reset.
- Link to the **volume page** on the Portale Archivi Nazionali and **Report shelfmark** button.
- `useModal` handles Esc, focus trap, focus restoration, scroll lock and stacked modals.

### 6.11 User reports (`SegnalazioneModal`)

| Type | Fields | Notes |
|---|---|---|
| **Wrong data** | who it refers to (the household or a family member), wrong field (mandatory), correct value | every datum on the card can be reported, family composition included; the current value is attached automatically |
| ***Portata* shelfmark** | shelfmark (required) | implicit prefix `ASFi, Catasto`; "other fonds" checkbox to remove it |
| **Other** | proposed value or notes | |
| *all* | mandatory email; optional notes (max 2000) and one image | hidden `website` field as a honeypot; `lib/comprimi-immagine.ts` reduces the image to a JPEG of 1600 px and max 400 kB, without metadata |

After sending, the confirmation "checked by the editorial team" appears: nothing is published without moderation. A proposed shelfmark becomes a contributed datum only after this verification; until then it is not cited as certain.

**Wrong location** (`SegnalazioneLuogoModal`). It opens from the place card on the **Map** page, not from the household card: the household dialog offers only the types in `TIPI_SEGNALAZIONE_FUOCO`. It shows the place and its current position with the certainty, and asks where the place is (max 300 characters), optional coordinates (two numbers separated by a comma, semicolon or space; latitude 42–45, longitude 9–13), source or notes, an optional image and the email, which is mandatory. At least one of place, coordinates and notes is required. The text and the coordinates form `valore_proposto` ("Ginestra Fiorentina — 43.7412, 11.1534"); the server records the current position. Accepting the report does not move the point on the map: the editorial team imports the correction with `db:import-luoghi` (see `backend.md`).

**Links to the map.** In Browse, the **See on the map** link next to the Table and Statistics tabs opens the map with the current search (`urlMappa`: simple filters or AST; sorting and collection excluded). In the household card, the **Place on the map** link opens `/mappa?luogo=<id_registrazione>` (`urlLuogo`) when the household has a place. The map centres at zoom 15 (`ZOOM_LUOGO` in `MappaLeaflet.tsx`), close enough to read the hamlets and roads around it. The selected place has a circle of at least 9 px in radius, its name always written next to it, and stays visible above the zones of a town.

**Households or mouths** (`Misura` in `lib/mappa.ts`). The **Households / Mouths** switch, a small toggle (`role="switch"`) with the two words at its sides, goes from households to mouths (*bocche*), that is, the recorded members, head included. It changes the size of the circles, the numbers next to the names, the totals and shares of the cities, the counts by certainty and the order of the lists. The minimum threshold stays in households, so that both views show the same places, and so does **Show the households**, which opens a list of families. The circles for mouths are divided by 4.4, the people per household in the whole catasto: they cover about the same area in both measures, and grow only where families are larger. If the backend does not return `bocche`, the switch does not appear.

**Map limits** (`LIMITI` in `MappaLeaflet.tsx`). The map stays on Tuscany: it cannot be dragged beyond the region's borders, nor zoomed out further than needed to see it whole. The minimum zoom depends on the size of the map area and is recalculated when that changes; if the area is wider than the region, the neighbouring territories show at the sides. A place outside these limits could not be reached: to locate one, they must be widened.

**Florence by gonfalone** (`features/mappa/PannelloFirenze.tsx`, `lib/gonfaloni.ts`). On the map of Tuscany the city is a single symbol, the Florentine lily, with its total number of households. A click, or zoom 13 and above, opens the 16 gonfaloni coloured by quarter (blue Santa Croce, red Santa Maria Novella, green San Giovanni, ochre Santo Spirito instead of white, which would not be readable on the map), and the panel lists the same entries, all reachable from the keyboard. The gonfalone card gives households, share of the city, quarter and indicators. `?gonfalone=<id_piviere>` opens it from the URL, and so does `?luogo=` with a place in the city. The data comes from `firenze` in `GET /api/mappa/luoghi`: if it is missing, the city does not appear.

The boundaries are in `features/mappa/data/confini-gonfaloni.json` (GeoJSON, one polygon per gonfalone, `codice` from the code of localities). They are traced from the Online Catasto map, Brown University, cited in the panel; the usage rights of the source still have to be checked. The file is optional: without it, the symbol, the list and the cards remain. The boundaries are indicative and have not been checked historically, especially in the centre.

**Pisa by quarter** (`PannelloCappelle.tsx`, `lib/pisa.ts`). Like Florence: a symbol from afar, the Pisan cross, and up close the four quarters (Kinzica, Ponte, Mezzo, Fuori Porta). The quarter card lists its parishes (*cappelle*), and each one opens its own households. The six parishes that stood outside the walls (`CAPPELLE_FUORI_MURA_PISA` in `@catasto/shared`) are kept apart: they are counted neither in the quarter's number nor in its area. **Show the households** uses the quarter's filters instead, which include them, and the card says so. Households without a quarter also have a separate list. `?pisa=<id_quartiere>` opens the card, and so does `?luogo=` with a parish; `quartiere` is already a search filter. Pisa's places are not drawn as circles, because almost all of them have the city's generic position: the exception is a parish outside the walls with a position of its own. The data comes from `pisa` in `GET /api/mappa/luoghi`: if it is missing, the parishes stay as circles.

The boundaries are in `features/mappa/data/confini-quartieri-pisa.json` (GeoJSON, `id` is `id_quartiere`). The division comes from "I quartieri storici pisani" by the Compagnia dello StilePisano, cited in the panel; the outer edge mostly follows the walls and the riverside streets in OpenStreetMap. Mezzo's boundary is adapted, without a historical source, so that San Frediano, San Salvatore, Santa Cecilia and San Michele in Borgo fall in their catasto quarter: `cappelle.test.ts` checks 21 churches. Inner divisions may be off by about 75 metres, and by more than 200 near the Cittadella.

**Volterra by contrada** (`lib/volterra.ts`). From afar the symbol, the griffin with the snake; up close the catasto's eight contrade. Each contrada is already a place in the database (series 32), so indicators and filters come from `luoghi` and the API does not change. `?luogo=` with a contrada opens the city with its card. Households recorded only as "Città di Volterra" count in the total and are kept apart in the panel. None of Volterra's places is drawn as a circle.

The boundaries are in `features/mappa/data/confini-contrade-volterra.json` (GeoJSON, `id` is `id_registrazione`). No fifteenth-century map exists: the contrade are reconstructed from the streets, gates and houses described by P. Ircani Menichini, *Il quotidiano e i luoghi di Volterra nel catasto del 1429-30* (2007), with help from volterracity.com, on the walls and streets of OpenStreetMap. Stretches without a source are in the `approssimati` list of the same file and are dashed on the map, as the legend at the bottom left explains (`LegendaConfini.tsx`); San Giusto is little more than an indication, because the ground has collapsed into the Balze. `volterra.test.ts` checks 11 known places. In the coat of arms the griffin is attested in the fifteenth century (Giovanni Santi, on the helmet given to Federico da Montefeltro in 1472), the snake comes from the arms of 1278 and the colours from today's arms.

**San Miniato by terziere** (`lib/san-miniato.ts`). From afar the lion with sword and crown; up close the three terzieri. The catasto records two of them, Poggighisi ("Poggiguisi" in the database) and Fuoriporta: Castelvecchio has a negative id, is drawn hatched and without numbers (third entry of the legend), and its card explains why it is empty. In volume 309 the two entries follow each other with no room for a third (folios 151-310 and from 311); a few rare names of Castelvecchio's magistrates of 1392-1399 reappear in both. This suggests, but does not prove, that its families are counted there. Countryside places positioned on the city because their own position is unknown are not drawn over the terzieri: the panel lists them.

The boundaries are in `features/mappa/data/confini-terzieri-san-miniato.json`. They are drawn behind the houses of the streets that F. Fiumalbi, "Terzieri e contrade di San Miniato nel '300" (SMARTARC, 2020), derives from the statute of 1337, on OpenStreetMap; his sketch was used only for comparison. The Rocca hill, piazza Buonaparte and San Francesco are approximate. `san-miniato.test.ts` checks 12 known places. The coat of arms comes from the statute of 1337 and the fresco of 1410.

**Prato by gate** (`lib/prato.ts`). From afar the coat of arms of the Comune; up close the eight gates of the old circuit, by which the catasto divides the city. Each gate is already a place in the database (`id_registrazione` 618-625), so the area does not depend on the position of the place. The households include the suburbs outside the walls, which are not drawn. The 16 places of the countryside positioned on the city are listed in the panel.

The boundaries are in `features/mappa/data/confini-porte-prato.json`. The outer edge follows the fourteenth-century walls of OpenStreetMap; to the north, where they have disappeared, the nineteenth-century cadastre (CASTORE). The order and place of the gates come from E. Repetti, *Dizionario geografico fisico storico della Toscana*, vol. IV (1841). **The boundaries between one gate and the next are reconstructed from the houses in the catasto**: many declarations say in which gate and in which street the house stands. If two gates name the same street, the boundary passes there or nearby; otherwise the place stays entirely on the side of its gate. Between one point and the next the line follows the streets of OpenStreetMap.

| Boundary | Evidence (ASFi, Catasto; for volume 135 the photo number is given) | Grade |
|---|---|---|
| Tiezi, Capo di Ponte | Via degli Ammannati, two houses facing each other (176, f. 533); vicolo Fior di Vetta (176, ff. 472v, 559v, 625) | Good |
| Santa Trinita, Leone | Via Cambioni (176, ff. 352, 373, 379v, 418; 135, photos 617 and 657) | Good |
| San Giovanni, Tiezi | Via dei Lanaioli (176, ff. 606, 612v); Mercatale (176, ff. 547, 588, 629; 175, ff. 22, 25) | Fair |
| Travaglio, San Giovanni | Piazza della pieve (176, ff. 529, 594v) | Fair |
| Capo di Ponte, A Corte | Calimala (176, ff. 476, 482v, 485, 508v); Santa Chiara (176, f. 428v) | Fair |
| Leone, Gualdimare | Porcellatico and chiasso del Tignoso, in Leone (135, photos 451 and 463) | One side only |
| Santa Trinita, A Corte | San Jacopo and the Carbonaie, in Santa Trinita (176, ff. 368v, 369v, 375) | One side only |
| Travaglio, Capo di Ponte | Loggia dei Guazzalotti and San Girolamo, in Capo di Ponte (176, ff. 375, 485v) | One side only |
| Gualdimare, Travaglio; Travaglio, Tiezi; Santa Trinita, Capo di Ponte | No house read | Hypothesis |

The old names are linked to today's streets through G. Miniati, *Narrazione e disegno della terra di Prato* (1596), and the *Storia delle strade* entries of the Comune di Prato.

**Why they are approximate.** The houses give points, not a line. Towards the new walls there are almost no points. The houses have been read for five gates: A Corte, Gualdimare and Travaglio are missing. The pages were transcribed with an automatic model, almost always only once, and need checking. The lines are drawn to respect the known places, so their agreement is not independent proof. Two contradictions remain: vicolo della Zecca, which the Comune places in Porta Fuia, falls in Santa Trinita; chiasso Sambucaio, in Santa Trinita, borders a house of Gualdimare (135, photo 25), but here the two gates do not touch. This is why all the inner boundaries are in `approssimati`, dashed, and the panel says so.

They must be revised with the houses of the three missing gates and with the "Descrizione della terra di Prato […] in octo porte" of 1555 (copy in Archivio di Stato di Prato, Buonamici, fasc. 3471), not yet consulted. `prato.test.ts` checks 16 known places.

The coat of arms is that of the Comune, in use since the first half of the fourteenth century: gules semé of golden lilies, with the chief of Anjou (azure, three golden lilies and the red label). Golden lilies on red already appear in the emblem of about 1335 in the Museo di Palazzo Pretorio.

**Pistoia by quarter** (`lib/pistoia.ts`). Like Pisa: from afar the coat of arms, up close the four quarters named after the gates (Lucchese, Guidi, Caldatica, Sant'Andrea), with their 29 parishes in the card. No parish is kept apart. `?pistoia=<id_quartiere>` opens the card, and so does `?luogo=` with a parish. The data comes from `pistoia` in `GET /api/mappa/luoghi`.

The boundaries are in `features/mappa/data/confini-quartieri-pistoia.json` (GeoJSON, `id` is `id_quartiere`). No map or description of the limits between the quarters has been found: all the inner ones are a reconstruction, dashed on the map. They follow today's streets so that each church falls in the quarter the catasto gives it; where no church is near they are only a hypothesis. The outer edge follows the OpenStreetMap walls in simplified form. `cappelle.test.ts` checks 28 churches, with positions rechecked against the sources below. Three doubts remain:

- San Michele in Bonaccio (1555) is not checked: all we know is that it stood in via degli Orafi, and only [Wikipedia](https://it.wikipedia.org/wiki/Chiesa_di_San_Michele_in_Bonaccio) says so, right along the boundary between Porta Lucchese and Porta Sant'Andrea.
- Santa Maria "a Pietra Anselmi" (1542) is Santa Maria Presbiteri Anselmi ("of the priest Anselmo"), later del Giglio, [a parish since the thirteenth century](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8420): the database name is probably a misreading. The catasto puts it in Porta Sant'Andrea, a deed of 1256 in Porta Lucchese (P. Gualtieri, *Pistoia nei secoli XII-XIII*, doctoral thesis, Università di Firenze, 2010, n. 176). The map follows the catasto, which is why Porta Sant'Andrea has a tip towards the Sala.
- San Vitale (1557) was rebuilt in 1610 to straighten the street (Tolomei): the point is that of today's church, and the one of 1427 may have stood slightly elsewhere.

Santa Maria in Borgo (1546) is Santa Liberata: the parish of San Bartolomeo, which took over its territory, writes that [the old name Santa Maria in Borgo became Santa Maria in Borgo Bambini in the fifteenth century, then Santa Liberata](http://www.parrocchiasanbartolomeo.it/intinerari--percorso-1-2-3.html).

**An independent check.** The catasto also divides the surroundings of the city into "Circonstanze" of the four gates, which were not used to draw the boundaries. Seen from the centre, the arrangement of the quarters agrees. So do the limits between Sant'Andrea and Guidi, to the north, and between Guidi and Caldatica, to the east. The other two may be off: the one between Lucchese and Sant'Andrea further north-west (Sala is under Porta Lucchese), the one between Caldatica and Lucchese further south-west (Ramini and San Bastiano are under Porta Caldatica). This is a clue, not proof: several positions are approximate, and the limits of the countryside need not continue inside the walls. The boundaries have therefore not been changed. They should be reviewed with the thirteenth-century *Liber Finium* (ed. Q. Santoli), not yet consulted.

**Sources for Pistoia:**

- Quarter of each parish and division of the surroundings by gate: the 1427/30 catasto, from the database.
- Churches, and where the position of each comes from:

| Churches | Source |
|---|---|
| San Paolo, Santa Maria Nuova, San Pier Maggiore, San Jacopo in Castellare, San Prospero, Sant'Andrea, Santa Maria in Borgostrada, Santa Maria in Ripalta, San Bartolomeo, Santa Liberata, San Salvatore, San Zeno, San Giovanni Fuorcivitas, San Giovanni in Corte, San Vitale | [Protected architectural heritage](https://www502.regione.toscana.it/geoscopio/servizi/wms/BENI_CULTURALI_E_DEL_PAESAGGIO.htm), Regione Toscana, February 2026: the point falls on the listed building, or within 20 m (San Pier Maggiore) |
| Sant'Ilario, San Leonardo | SIUSA gives the street corner: [via del Presto and via Bracciolini](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8452), [via San Marco and via degli Argonauti](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8413) |
| San Michele in Cioncio, Santa Maria Presbiteri Anselmi, Santa Maria Maggiore (Cavaliera), Sant'Anastasio, Santa Maria Maddalena al Prato, San Piero in Strada, Santa Maria Forisportam | F. Tolomei, [*Guida di Pistoia*](https://archive.org/details/guidadipistoiape00tolo), 1821: by piazza dello Spirito Santo, across via degli Orafi, next to the Palazzo comunale, in piazza della Sala, opposite San Francesco, at Porta Lucchese. For the last one, demolished in the sixteenth century, [Treccani](https://www.treccani.it/enciclopedia/pistoia_%28Enciclopedia-dell'-Arte-Medievale%29/): the point is the Madonna dell'Umiltà |
| San Matteo, San Marco, San Piero in Cappella, Santa Maria in Torre | Wikidata only: no better source for the point has been found. Gualtieri (n. 63) puts San Matteo in Porta Caldatica, like the catasto; Leporatti calls Santa Maria in Torre "hard to locate" |

- Walls and streets: OpenStreetMap.
- Old names and parishes: SIUSA, Sistema informativo unificato per le Soprintendenze archivistiche, records [San Michele Arcangelo in Piazza](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8310) (for the name Cavaliera), [Sant'Andrea](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8415), [Sant'Ilario](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8452), [San Leonardo](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8413), [San Michele in Cioncio](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8421), [Santa Maria a Ripalta](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8412), [Santa Maria in Borgo Strada](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8418), [Santa Maria Presbiteri Anselmi](http://dati.san.beniculturali.it/SAN/produttore_SIUSA_san.cat.sogP.8420).
- Walls and gates: S. Leporatti, [*La costruzione della città medievale*](https://amsdottorato.unibo.it/id/eprint/5968/1/leporatti_silvia_tesi.pdf), doctoral thesis, Università di Bologna, 2013; P. Gualtieri, [*Pistoia nei secoli XII-XIII*](https://flore.unifi.it/retrieve/e398c378-cbb2-179a-e053-3705fe0a4cff/gualtieri%2022.pdf), doctoral thesis, Università di Firenze, 2010.
- Rural communes under the gates in the thirteenth-century *Liber Focorum*: M. Ronzani, "L'inquadramento pastorale della diocesi di Pistoia nei secoli XI-XIII", in *Il territorio pistoiese dall'alto Medioevo allo Stato territoriale fiorentino*, ed. F. Salvestrini, Pistoia, 2004.
- Origins of Sant'Anastasio, San Bartolomeo and San Pier Maggiore: A. Fabbri, ["Chiesa e vita religiosa nel territorio pistoiese tra l'XI e l'inizio del XII secolo"](https://doi.org/10.36253/979-12-215-0335-7.06), 2024.

To be consulted, in the *Bullettino Storico Pistoiese* ([index](https://www.societapistoiesestoriapatria.it/wp-content/uploads/2026/08/indice-generale-2026.pdf)): A. Cecchi and M. Innocenti, "Schede di toponomastica urbana" I-VIII, divided by quarter (XCII-XCIX); F. Rauty, "La chiesa ed il quartiere di San Matteo" (CI, p. 117); "Un gruppo di pergamene della chiesa di San Michele in Bonaccio" (CIII, p. 129).

The coat of arms, chequered silver and red, is that of the [Statute of the Comune](https://dait.interno.gov.it/documenti/statuti/statuto-comune-pt-pistoia.pdf); the number of chequers and the shape of the shield are a graphic choice.

**Adding a city** divided into quarters with parishes below them, like Pisa and Pistoia: series and quarters in `mappa.service.ts` (`componiPerQuartiere`), the field in `MappaLuoghi`, the data in `lib/cappelle.ts` (`CITTA_A_CAPPELLE`) and `lib/citta.ts`, the texts in `PannelloCappelle.messages.ts` and `MappaPage.messages.ts`.

**Adding a city** whose areas are already places in the database, like Volterra, San Miniato and Prato: its data in `lib/zone.ts` (`CITTA_A_LUOGHI`) and `lib/citta.ts`, its texts in `PannelloZone.messages.ts` and `MappaPage.messages.ts`. Panel (`PannelloZone.tsx`), drawing and URL are shared.

**Households of a place** (`MenuMappa`, `ElencoFuochi`, `hooks/useFuochiSoggetto.ts`). A right-click, or a long press, on a circle, a gonfalone, a quarter of Pisa or Pistoia, a contrada of Volterra, a terziere of San Miniato or a gate of Prato opens a menu with two entries: **Show the households here** and **Open in Browse**. The first lists the families in the panel without leaving the map, 20 at a time (`fetchFuochi`), with a name search, sorting by name or taxable assets, and the same card as the table (`SchedaFuoco`). The second opens Browse with the place's filters already set; "back" returns to the card. From the keyboard, start from the card's **Show the households** button. The map's active filters still apply (`ricercaDelSoggetto`). If the place has no `filtro`, the menu only offers the card.

### 6.12 Editors' panel (`pages/AdminPage.tsx`, `features/admin`)

Editors sign in with their personal token ([Backend and API](backend.md), § 6.4). If the access expires or is revoked during work, the first refused request returns to the sign-in page.

Four sections in a menu on the left (at the top on phones), chosen with `?sezione=`: **Segnalazioni** (reports), **Statistiche** (statistics) and, for admins only, **Redattori** (editors) and **Sistema** (system). The panel hides the sections, but the server is what protects them. `Pagina.tsx` gives the last three the same frame.

**Segnalazioni**

- **List** on the left: tabs per state with counts, type, search in the text or by number. Identical reports still open are a single row ("3 uguali"). Filters and the open report are in the URL.
- **Dati modificati** (changed data, `Modifiche.tsx`), next to the states: each correction with the value before and after, editor, date, reason and origin: **Modifica a mano** (changed by hand), the number of the report or **Correzione del sito** (correction by the site).
- **Detail** on the right: value on the site now, proposal, notes, the reporter's email and image, copies with the reason and the date of each (`Copie.tsx`), previous decisions and internal note. Next to it is the folio of the proposed shelfmark, already open, or that of the *campione* for the other types, with `ArchivioViewerModal` in `inline` mode.
- **Several editors at once.** List and detail are read again every 10 seconds, only while the browser tab is visible. The note being written is left alone; if someone else has changed it in the meantime, the panel says so.
- **After a decision** the next report opens, skipping the copies closed together (`prossima.ts`).
- Accepting a shelfmark publishes it; for the other types it records the decision, and the datum is changed with **Modifica i dati** (edit the data).

**Correcting from the site** (`ModificaFuoco`). A logged-in editor sees **Editors** in the menu and **Edit the data** on every household card; from the panel, **Vai al sito** (go to the site) and **Apri la scheda sul sito** (`/?fuoco=<id>`, which shows only that household, already open) lead the other way. The form loads only when opened, sends only the changed data with their starting value ([Backend and API](backend.md), § 6.6) and asks for the reason. It recalculates the taxable amount when wealth or deductions change, if for that household it equalled wealth minus deductions. Volume and folio have a fixed prefix, "v." and "c." (`siglaCampo` in `campi.ts`), and accept digits only, as in the report form. The `catasto-redazione` flag in `localStorage` keeps every visitor from asking the server whether they are an editor: it grants no rights.

**Statistiche** (`Statistiche.tsx`, `Grafici.tsx`, `periodi.ts`): period of 7, 30, 90 days or one year; visits in columns per day, week or month, readable from the keyboard and as a table too; usage figures with their variation, only if collection also covers the previous period; editorial work; data to complete. Charts are HTML and CSS, without libraries, in a single colour (`--chart-1`).

**Redattori** (`Redattori.tsx`): adding, editing, new token, suspension, deletion of editors who never worked, and history. Confirmations open inside the row. The token is shown only once.

**Site counters** (`features/visite`). `conta()` keeps the events in memory and sends them when the page goes to the background; only from the published site and never from an editor's browser. A search counts after a two-second pause, with only the fields used; the About page says what is counted and how visitors are estimated, and must be updated if the list or the estimate changes ([Backend and API](backend.md), § 6.7).

The panel's requests use relative paths, never `VITE_API_URL`, because the cookie is sent only to the same origin. In development `vite.config.js` forwards `/api/admin` to port 3005.

---

## 7. Interface language

The **EN/IT** button in the header switches the site language; the choice is kept in `localStorage` (`lang`) and, on the first visit, follows the browser language (Italian if the browser is Italian, English otherwise).

- Core in `src/i18n/`: `LanguageProvider` (in `Providers`), `useLanguage()`, `useT(messages)`; outside React, `translate()` and `getLang()`.
- Each component keeps its texts in an `X.messages.ts` file next to the code, with `defineMessages({ it, en })`: TypeScript flags missing English keys.
- Labels of registry fields and operators (`@catasto/shared`, which stays in Italian) are shown through `fieldLabel()` / `operatorLabel()`.
- Values of the lookup tables (occupations, house, livestock, ...) are translated by the backend: `apiRequest` adds `?lang=en` and the TanStack Query cache is invalidated when the language changes. Places and personal names are not translated. See [Backend and API](backend.md), Translations section.

---

## 8. Theme and style

- Colour tokens defined in `src/index.css` (`:root` and `.dark`) and exposed to Tailwind v4 with `@theme`; `dark` variant based on the `.dark` class on `<html>`.
- `useDarkMode` reads `localStorage.theme`, otherwise `prefers-color-scheme`; `public/theme-init.js` applies the class before the first paint to avoid flashes.
- Typeface: **Ysabeau Office** (package `@fontsource-variable/ysabeau-office`) for the whole interface.
- `prefers-reduced-motion` is honoured globally.

---

## 9. Configuration, build and deployment

### 9.1 Commands

| Command (in `frontend-catasto/`) | Effect |
|---|---|
| `npm run dev` | Vite server on `http://localhost:5173` |
| `npm run build` | bundle in `dist/` |
| `npm run preview` | serves the build |
| `npm run lint` | ESLint, with the shared `eslint.config.base.mjs` configuration at the root, zero warnings allowed |
| `npm test` | Vitest (node environment; jsdom in component and hook tests) |

### 9.2 Variables

Only `VITE_API_URL` (optional, read at build time).

### 9.3 Docker

Single image (`Dockerfile` at the root): the backend also serves the frontend build (`backend-catasto/src/static.ts`, active when `STATIC_DIR` is set). SPA fallback to `index.html` for every GET outside `/api` and `/health`; `/assets/` with a one-year immutable cache (a missing asset is a 404); `index.html` and the other static files with `no-cache`; compression and the body limit are already applied by Express.

### 9.4 Security headers

`FRONTEND_SECURITY_HEADERS` in `backend-catasto/src/static.ts` (the same as `vercel.json`): CSP `default-src 'self'; script-src 'self'; img-src 'self' data: https:; connect-src 'self'; frame-ancestors 'none'…`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, COOP. On frontend responses they replace helmet's, whose default CSP contains `upgrade-insecure-requests`. HSTS must be configured on the TLS terminator.

### 9.5 Vercel

`vercel.json`: same headers with `connect-src 'self' https:`. The backend runs in the same project as a Vercel Function (`api/index.js`, which exports the Express app from `backend-catasto/src/app.ts`, compiled into `server/app.mjs` by `npm run build:api`): rewrites send `/api/*` and `/health` to the function, everything else to `index.html`. Frontend and API share the domain, so `VITE_API_URL` must be left empty (or removed) and `CORS_ORIGIN` is not needed.

Vercel project settings: Root Directory `frontend-catasto`, Vite framework, "Include files outside the Root Directory" enabled (the default). Environment variables (Production): `DB_HOST`, `DB_PORT` (4000 for TiDB Cloud), `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL=true`, `TRUST_PROXY=1`, `SHARED_STATE=mysql` and `SEGNALAZIONI_SALT`. Each function instance opens at most 5 DB connections (`DB_CONNECTION_LIMIT` to change it). Without `SHARED_STATE=mysql` rate limiting is in memory and applies per instance.

---

## 10. Tests

### 10.1 Unit tests

Unit tests on the pure logic in `features/catasto/lib/`:

- `archivio.test.ts`: choice of the volume part, folio lookup, IIIF URLs;
- `segnatura.test.ts`: parsing of *portata* shelfmarks;
- `simple-filters.test.ts`: conversion of filters into parameters;
- `formato.test.ts`: florins, ages and places with missing data;
- `query-ast-validate.test.ts`: structural validation of shared links, depth limits, tolerant `pruneAst`;
- `saved-queries.test.ts`: id generation even outside HTTPS.

### 10.2 Component and hook tests

With Testing Library, in jsdom (declared at the top of the file with `// @vitest-environment jsdom`; `src/test/setup.ts` sets the Italian language and unmounts the DOM after each test, `src/test/render.tsx` provides the app's providers):

- `CatastoRow.test.tsx`: the row is not focusable, it opens from the button with `aria-expanded`/`aria-controls`, the folio viewer does not expand the row, missing values do not become 0;
- `Pagination.test.tsx`: controls disabled at the edges and while loading, page change only on Enter;
- `useCatastoFilters.test.tsx`: geographic cascade, sorting, executable AST, opening from a `#q=` link;
- `glossary.test.ts`: one glossary decision for every registry field, complete IT/EN entries;
- `GlossaryTerm.test.tsx`: description always linked, opening on focus, Esc with focus returned, tap without propagating the click to the row;
- `GuidedTour.test.tsx`: opening on the first visit, full tour, Skip and Esc remembered, reopening from the button;
- `GlossarioPage.test.tsx`: one anchor per entry, the index and the theme sections;
- `compare-selection.test.ts` and `compare-format.test.ts`: serialisation and parsing of the `#confronta=` link, invalid ids, limit of five, tampered `sessionStorage`, differences with missing data;
- `Compare.test.tsx`: checkboxes and bar, opening from two *fuochi*, columns and differences, links with non-existent ids, limit of five, Esc and Clear;
- `StatsPanel.test.tsx`: "Other" and "Not stated" bars, grouping of large *fuochi*, economic table with non-computable values, data tables, error with Retry;
- `Tabs.test.tsx`: a single tabbable tab, arrows, Home and End;
- `ExportMenu.test.tsx`: opening and closing with Esc, two files for CSV with family members, one file for XLSX, server message beyond the cap.

### 10.3 API client

`api/client.test.ts` checks the file name from `Content-Disposition` and the errors of `apiDownload`.

---

## 11. Known limitations

The issues raised by the September 2026 review have been fixed (history in [Code review](code-review.md)). Two accessibility improvements remain open:

- table rows are focusable and contain buttons (nested interactive elements);
- some icons next to a visible label lack `aria-hidden`.

---

## 12. References and sources

- Herlihy, David, and Christiane Klapisch-Zuber. *Les Toscans et leurs familles. Une étude du catasto florentin de 1427*. Paris: Presses de la Fondation nationale des sciences politiques – Éditions de l'EHESS, 1978.
- Digitised data: ACRH, <https://journals.openedition.org/acrh/7458>.
- Images: Archivio di Stato di Firenze, Portale Archivi Nazionali, IIIF service (folio viewer, §6.10).
- W3C, *Web Content Accessibility Guidelines (WCAG) 2.1*, level AA (§2.1).

---

## 13. Change log

| Version | Date | Author | Description |
|---|---|---|---|
| 1.x | — | — | Earlier versions, without a change log |
| 2.0 | 2026-10-29 | Pasquale Ruotolo | Rewrite according to CAT-DOC-00 and English translation |
| 2.1 | 2026-11-01 | Pasquale Ruotolo | nginx replaced by the backend in the Docker image; API on Vercel in the same project |
| 2.2 | 2026-11-01 | Pasquale Ruotolo | Vercel Function: backend compiled into `server/app.mjs` (`build:api`) |
| 2.3 | 2026-11-01 | Pasquale Ruotolo | Map page in the menu, advanced search and place from the URL, links from Browse and the household card, wrong-location report |
| 2.5 | 2026-12-23 | Antonio Orfitelli | Ages coded in the source spelled out in the household card and the comparison, "Age" entry in the glossary |
| 2.6 | 2026-12-23 | Antonio Orfitelli | Map: Florence by gonfalone, place menu and household list in the panel (§ 6.11) |
| 2.7 | 2026-12-23 | Antonio Orfitelli | Map: boundaries of Florence's gonfaloni (§ 6.11) |
| 2.8 | 2026-12-23 | Antonio Orfitelli | Map: Pisa by quarter (§ 6.11) |
| 2.9 | 2026-12-23 | Pasquale Ruotolo | Map: Volterra by contrada (§ 6.11) |
| 2.10 | 2026-12-23 | Pasquale Ruotolo | Map: San Miniato by terziere, panel shared by the cities whose areas are places (§ 6.11) |
| 2.11 | 2026-12-26 | Antonio Orfitelli | Map: Prato by gate (§ 6.11) |
| 2.12 | 2026-12-26 | Antonio Orfitelli | Map: Pistoia by quarter, panel shared by Pisa and Pistoia (§ 6.11) |
| 2.13 | 2026-12-26 | Antonio Orfitelli | Map: limits on Tuscany (§ 6.11) |
| 2.14 | 2026-12-26 | Antonio Orfitelli | Map: switch between households and mouths (§ 6.11) |
| 2.15 | 2026-12-26 | Antonio Orfitelli | Map: switch between households and mouths on a single line (§ 6.11) |
| 2.16 | 2026-12-26 | Antonio Orfitelli | Map: closer zoom and written name for the place opened from the household card (§ 6.11) |
| 2.17 | 2026-12-27 | Pasquale Ruotolo | Editors' panel `/admin` (§ 3, § 6.12) |
| 2.18 | 2026-12-27 | Pasquale Ruotolo | User reports: every datum on the card, mandatory email, image (§ 6.11); panel: grouped copies, automatic refresh, editing the data from the site too (§ 6.12); Vercel without FormSubmit variables (§ 8) |
| 2.19 | 2026-12-27 | Pasquale Ruotolo | Panel: **Dati modificati** (§ 6.12); fixed "v." and "c." prefixes for volume and folio (§ 6.11, § 6.12) |
| 2.20 | 2026-12-27 | Antonio Orfitelli | Glossary by theme, new entries and hints in all the filters (§ 6.5) |
| 2.21 | 2026-12-27 | Pasquale Ruotolo | Panel: section menu, **Statistiche**, **Redattori**, **Sistema** (§ 6.12); visit counters |
| 2.22 | 2026-12-27 | Pasquale Ruotolo | Editors: **Elimina** (delete) button (§ 6.12); shares never rounded up to 100% |
| 2.23 | 2026-12-27 | Pasquale Ruotolo | About page: note on usage statistics (§ 6.12) |
| 2.24 | 2026-12-27 | Pasquale Ruotolo | About page: the note describes the visitor estimate (§ 6.12) |
