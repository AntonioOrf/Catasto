# Installazione e deployment

🇮🇹 **Italiano** · 🇬🇧 [English](en/installation.md)

| Campo | Valore |
|---|---|
| Identificativo | `CAT-DOC-01` |
| Titolo | Installazione e deployment del portale Catasto fiorentino del 1427/30 |
| Versione | 2.13 |
| Data | 2026-12-27 |
| Stato | Approvato |
| Classificazione | Pubblico |
| Responsabili | Antonio Orfitelli, Pasquale Ruotolo |
| Lingua | Italiano (testo di riferimento) |
| Traduzione | [English](en/installation.md) |
| Documenti collegati | [Standard documentale](standard-documentale.md) (`CAT-DOC-00`) · [Architettura e modello dati](architettura.md) (`CAT-DOC-02`) · [Backend e API](backend.md) (`CAT-DOC-03`) · [Frontend](frontend.md) (`CAT-DOC-04`) · [Casi d'uso](casi-d-uso.md) (`CAT-DOC-05`) · [Revisione del codice](revisione-codice.md) (`CAT-DOC-06`) · [Portabilità](portabilita.md) (`CAT-DOC-07`) · [Readme del repository](../readme.md) |

---

## 1. Scopo e destinatari

Il documento è rivolto a sviluppatori e amministratori di sistema. Descrive come configurare il portale del **Catasto fiorentino del 1427/30** in sviluppo locale (§2) e in produzione con Docker (§3) e su Vercel (§4), come viene pubblicata automaticamente l'immagine Docker (§5) e come risolvere i problemi più frequenti (§6). Altre piattaforme (Kubernetes, OpenShift, Podman, macchine senza container) e il trasferimento sui server di un ateneo sono trattati in [Portabilità e trasferimento all'ateneo](portabilita.md). Le variabili d'ambiente sono descritte in dettaglio in [Backend e API](backend.md), sezione «Variabili d'ambiente»; la procedura corrisponde al caso d'uso UC-8 «Installare e aggiornare il portale» di [Casi d'uso](casi-d-uso.md). Per la struttura complessiva si veda [Architettura e modello dati](architettura.md).

Il database del portale contiene dati di tre livelli di provenienza (standard `CAT-DOC-00`, §5.6):

- **dati della fonte**: il dump `Catasto.sql`, con i dati trascritti dalla ricerca Herlihy–Klapisch-Zuber e digitalizzati da ACRH;
- **dati contribuiti**: le tabelle applicative `segnalazioni` e `fuoco_segnature` (segnature della portata proposte dagli utenti e pubblicate dopo la verifica della redazione), create dalle migrazioni;
- **dati derivati**: calcolati dal portale (ad esempio le opzioni dei filtri tenute in cache dal backend).

---

## 2. Sviluppo locale

Configurazione consigliata per modificare il codice con ricaricamento immediato.

### 2.1 Prerequisiti

- **Node.js 20** o superiore (React Router 7 e Vite richiedono Node ≥ 20; la CI usa Node 20)
- **MySQL 8** in esecuzione, oppure Docker (§2.3)
- **Git**
- Il dump **`Catasto.sql`** (dati della fonte): non è nel repository per scelta (i dati non sono pubblici), va richiesto a chi gestisce il progetto

### 2.2 Installazione

```bash
git clone https://github.com/AntonioOrf/Catasto.git
cd Catasto
npm install        # installa tutti i workspace e compila @catasto/shared
```

### 2.3 Database

```bash
mkdir -p init && cp /percorso/del/Catasto.sql init/Catasto.sql
mysql -u root -p -e "CREATE DATABASE catasto CHARACTER SET utf8mb4"
mysql -u root -p catasto < init/Catasto.sql
```

Senza un MySQL installato, lo stesso database si avvia con Docker. Al primo avvio importa `init/Catasto.sql`; utente, password e nome sono `catasto`:

```bash
docker compose -f docker-compose.dev.yml up -d
```

> **Attenzione** — In sviluppo il `.env` non deve puntare al TiDB di produzione: una segnalazione di prova o una migrazione non ancora approvata finirebbe sul sito pubblico.

### 2.4 Configurazione

**`backend-catasto/.env`** (letto da `npm run dev` e dalle migrazioni in sviluppo). I valori seguenti sono fittizi:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=il_tuo_utente
DB_PASSWORD=la_tua_password
DB_NAME=catasto
PORT=3005

# Facoltative in sviluppo: vedi docs/backend.md
# SEGNALAZIONI_SALT=stringa_di_prova
```

**`frontend-catasto/.env`** è facoltativo: senza, in sviluppo il frontend usa già `http://localhost:3005`.

```env
VITE_API_URL=http://localhost:3005
```

### 2.5 Migrazioni

Le migrazioni creano le tabelle applicative (`segnalazioni`, `fuoco_segnature`, `traduzioni_lookup`, `luoghi_geo`). **Sono obbligatorie**: senza di esse la ricerca risponde con un errore 500 e la mappa resta vuota. Vanno rilanciate dopo ogni `git pull` che aggiunge un file in `backend-catasto/migrations/`.

```bash
npm run db:migrate -w catasto-backend
```

### 2.6 Avvio

```bash
npm run dev
```

- Frontend: <http://localhost:5173>
- API: <http://localhost:3005> · stato: <http://localhost:3005/health>

### 2.7 Controlli prima di una PR

Sono gli stessi passi della CI:

```bash
npm run build
npm run lint -w catasto-frontend
(cd backend-catasto && npx tsc --noEmit)
(cd frontend-catasto && npx tsc --noEmit)
npm test
```

---

## 3. Produzione con Docker

### 3.1 Servizi

| Container | Immagine | Porta host | Ruolo |
|---|---|---|---|
| `catasto-app` | `ipavon/catasto1427:latest` | **`1427`** | sito statico e API Node.js nello stesso processo |

Il `docker-compose.yml` **scarica le immagini da Docker Hub**: non compila il codice locale. Il database è esterno: **TiDB Cloud, lo stesso di Vercel** (§4), così ciò che si scrive da un sito compare anche sull'altro. Dall'esterno si espone solo la porta 1427, da mettere dietro un terminatore TLS (reverse proxy o CDN).

### 3.2 Prima installazione

```bash
# nella cartella che contiene docker-compose.yml
cp .env.prod.example .env      # poi modificare tutti i valori segreti
docker compose up -d
```

Se manca una credenziale del database il compose si ferma e indica quale.

Variabili da impostare in `.env` (il file di esempio le commenta tutte):

| Variabile | Obbligatoria | Note |
|---|---|---|
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | sì | credenziali di TiDB, le stesse di Vercel |
| `DB_PORT`, `DB_SSL` | no | default `4000` e `true`, i valori di TiDB Cloud |
| `SEGNALAZIONI_SALT` | sì | stringa casuale lunga, uguale su Vercel; senza, il limite di segnalazioni per IP non funziona e nei log compare un errore |
| `VISITATORI_STIMATI` | no | `true` accende la stima dei visitatori, solo dopo aver aggiornato l'informativa sulla privacy; default spenta |
| `TRUST_PROXY` | secondo il caso | vuota se la porta 1427 è esposta direttamente; `1` se davanti c'è un reverse proxy e la porta non è raggiungibile senza passare da lì. Usare un numero (`true` renderebbe falsificabile l'IP) |
| `MIGRATE_ON_START` | no | default `true`; `false` con l'utente limitato del §3.7 |
| `SHARED_STATE` | no | default `cache`: l'invalidazione delle cache raggiunge anche Vercel; `mysql` solo con più repliche |
| `CORS_ORIGIN` | no | solo se il frontend sta su un altro dominio |

### 3.3 Migrazioni

Dopo un merge le migrazioni le applica la CI (§4.3). Come ulteriore garanzia, il container `app` applica le migrazioni **da solo a ogni avvio**, prima di far partire il server: il runner esegue solo i file di `backend-catasto/migrations/` non ancora registrati. Nei log (`docker compose logs app`) compaiono le righe `✅ …` o `↩️ … (già applicata)`.

Se una migrazione fallisce, il server non parte e il compose lo riavvia. Per rilanciare le migrazioni a mano:

```bash
docker compose exec app node backend-catasto/dist/scripts/migrate.js
```

### 3.4 Verifica

```bash
docker compose ps                        # catasto-app "healthy"
curl http://127.0.0.1:1427/health        # {"status":"ok","db":"up"}
curl -I http://127.0.0.1:1427/           # 200 text/html (il sito)
```

Infine inviare una segnalazione di prova dal sito e trovarla nel pannello `/admin`.

### 3.5 Aggiornamento

```bash
docker compose pull app
docker compose up -d app   # le nuove migrazioni si applicano all'avvio
```

Passaggio dalla vecchia configurazione a due immagini (`catasto-backend` + `catasto-frontend` con nginx): aggiornare `docker-compose.yml` e `.env`, poi `docker compose pull app && docker compose up -d --remove-orphans`, che ferma e rimuove i due container vecchi. Se davanti alla porta 1427 c'è un reverse proxy, rivedere `TRUST_PROXY` (vedi `.env.prod.example`).

In alternativa il server può controllare periodicamente Docker Hub (ad esempio con Watchtower) e aggiornare i container da solo; anche in questo caso le migrazioni si applicano all'avvio del backend.

Per tornare a una versione precedente, sostituire `:latest` con il tag dello SHA corto (es. `ipavon/catasto1427:1a2b3c4`, illustrativo) e rieseguire `docker compose up -d`.

### 3.6 Compilare l'immagine in locale

Utile per provare modifiche non ancora pubblicate. Il contesto di build è la root del monorepo:

```bash
docker build -t ipavon/catasto1427:latest .
docker compose up -d
```

### 3.7 Utente del database per i siti

I siti non hanno bisogno di creare o cancellare tabelle: conviene dare al server e a Vercel un utente limitato, e tenere quello completo solo nei segreti della CI (§5.2), che applica le migrazioni. Dall'editor SQL di TiDB Cloud, con l'utente completo:

```sql
-- <prefisso>: quello del cluster TiDB Cloud; <database>: DB_NAME
CREATE USER '<prefisso>.catasto_app'@'%' IDENTIFIED BY '<password>';
GRANT SELECT ON <database>.* TO '<prefisso>.catasto_app'@'%';
GRANT INSERT, UPDATE, DELETE ON <database>.segnalazioni    TO '<prefisso>.catasto_app'@'%';
GRANT INSERT, UPDATE, DELETE ON <database>.fuoco_segnature TO '<prefisso>.catasto_app'@'%';
GRANT INSERT, UPDATE, DELETE ON <database>.rate_limit_hits TO '<prefisso>.catasto_app'@'%';
GRANT INSERT, UPDATE ON <database>.cache_generazioni       TO '<prefisso>.catasto_app'@'%';
GRANT INSERT, DELETE ON <database>.segnalazione_immagini   TO '<prefisso>.catasto_app'@'%';
GRANT UPDATE ON <database>.fuochi                          TO '<prefisso>.catasto_app'@'%';
GRANT UPDATE ON <database>.parenti                         TO '<prefisso>.catasto_app'@'%';
GRANT INSERT ON <database>.modifiche                       TO '<prefisso>.catasto_app'@'%';
GRANT INSERT, UPDATE, DELETE ON <database>.redattori       TO '<prefisso>.catasto_app'@'%';
GRANT INSERT, UPDATE ON <database>.statistiche_giorno      TO '<prefisso>.catasto_app'@'%';
GRANT INSERT, UPDATE, DELETE ON <database>.visitatori_giorno TO '<prefisso>.catasto_app'@'%';
GRANT INSERT, UPDATE, DELETE ON <database>.visitatori_sale TO '<prefisso>.catasto_app'@'%';
```

Poi si cambiano `DB_USER` e `DB_PASSWORD` su Vercel e nel `.env` del server, dove serve anche `MIGRATE_ON_START=false`: con questo utente il runner non può creare `schema_migrations` e il container non partirebbe. Gli script che scrivono (`db:import-*`, `db:redattore`) richiedono l'utente completo.

`modifiche` esiste dalla migrazione 027: senza il suo permesso accettare o respingere una segnalazione dà errore. `segnalazione_immagini` esiste dalla 031: il suo permesso serve anche per decidere una segnalazione senza immagine. `UPDATE` su `fuochi` e `parenti` serve a **Modifica i dati**; `INSERT`, `UPDATE` e `DELETE` su `redattori` alla gestione degli accessi dal pannello. `statistiche_giorno` esiste dalla 035 e le due tabelle dei visitatori dalla 036: senza i loro permessi il sito funziona ma non conta le visite.

**Accessi al pannello `/admin`.** Dal proprio computer, con `backend-catasto/.env` che indica il database dei siti e l'utente completo:

```bash
npm run db:redattore -w catasto-backend -- aggiungi "Nome Cognome"
npm run db:redattore -w catasto-backend -- ruolo 3 admin
```

Il token si vede solo in quel momento e va consegnato in modo riservato. `elenco` mostra gli accessi con id e ruolo, `revoca <id>` ne chiude uno, `riattiva <id>` lo riapre con un token nuovo. Il terminale serve per nominare il primo admin: gli altri accessi li gestisce lui dalla sezione **Redattori** del pannello. Vale per entrambi i siti, perché il database è lo stesso; serve HTTPS ([Backend e API](backend.md), §6.4).

### 3.8 Copia del database

I dati contribuiti (segnalazioni e segnature) esistono solo in TiDB: conviene farne una copia periodica. Dalla cartella del `.env`, con il client di `mysql:8.0`, in TLS con verifica del certificato:

```bash
docker run --rm --env-file .env mysql:8.0 sh -c 'mysqldump -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASSWORD" --ssl-mode=VERIFY_IDENTITY --ssl-ca=/etc/pki/tls/certs/ca-bundle.crt --skip-lock-tables --skip-add-locks --no-tablespaces --set-gtid-purged=OFF --column-statistics=0 --skip-routines --skip-triggers --ignore-table="$DB_NAME.visitatori_giorno" --ignore-table="$DB_NAME.visitatori_sale" --default-character-set=utf8mb4 "$DB_NAME"' > dump-tidb-$(date +%F).sql
```

Il file deve terminare con `-- Dump completed`. Le due tabelle dei visitatori restano fuori: contengono dati che si cancellano ogni giorno, e una copia li conserverebbe. Non aggiungere `--single-transaction`: TiDB Cloud la rifiuta (`SAVEPOINT sp does not exist`). Ogni tabella è comunque coerente al suo interno. I commenti specifici di TiDB (`/*T![...] */`) sono ignorati da MySQL, quindi il dump si importa anche in un MySQL 8, per ripartire se TiDB non è disponibile o per lo sviluppo. Contiene dati personali: in sviluppo, dopo l'import, vanno tolti con

```sql
UPDATE segnalazioni SET email = NULL, ip_hash = NULL, updated_at = updated_at;
```

### 3.9 Passare dal MySQL del server a TiDB

Fino alla versione 2.6 di questo documento il compose avviava un MySQL proprio (`catasto-db`), separato da TiDB. Per passare al database unico, **prima** di aggiornare `docker-compose.yml`:

1. Fermare il sito, così non arrivano altre segnalazioni, e fare una copia del MySQL:
   ```bash
   docker compose stop app
   docker compose exec -T db sh -c 'mysqldump -u root -p"$MYSQL_ROOT_PASSWORD" --single-transaction --routines --triggers "$MYSQL_DATABASE"' > backup-mysql-$(date +%F).sql
   ```
2. Elencare segnalazioni e segnature e confrontarle con quelle di TiDB:
   ```bash
   docker compose exec db sh -c 'mysql -u root -p"$MYSQL_ROOT_PASSWORD" --default-character-set=utf8mb4 "$MYSQL_DATABASE" -e "SELECT id, id_fuoco, tipo, valore_proposto, stato, created_at FROM segnalazioni ORDER BY created_at; SELECT * FROM fuoco_segnature"'
   ```
   Le righe presenti solo qui vanno inserite in TiDB **senza** il loro `id`, che là può appartenere a un'altra segnalazione; in `fuoco_segnature` si aggiorna `id_segnalazione` con quello nuovo.
3. Aggiornare `docker-compose.yml` e, in `.env`, aggiungere le variabili `DB_*` e usare lo stesso `SEGNALAZIONI_SALT` di Vercel.
4. Avviare il sito e togliere il vecchio container del database:
   ```bash
   docker compose pull app && docker compose up -d --remove-orphans
   ```
5. Eseguire le verifiche del §3.4, poi inviare una segnalazione di prova da un sito e controllare che sia visibile dall'altro.

La cartella `./mysql_data` resta sul server: si cancella solo quando il confronto è concluso e la copia è al sicuro.

---

## 4. Produzione su Vercel

Su Vercel un solo progetto serve sito e API: il frontend come sito statico, il backend come Vercel Function (`frontend-catasto/api/index.js`, che esporta l'app Express). Il database è TiDB Cloud, lo stesso del server Docker (§3).

La funzione non importa i sorgenti del backend: `npm run build` del frontend, dopo `vite build`, compila `backend-catasto/src/app.ts` in un solo file, `frontend-catasto/server/app.mjs` (`scripts/build-api.mjs`, esbuild), con dentro il pacchetto condiviso `@catasto/shared` e tutte le dipendenze npm del backend (express, mysql2, exceljs...): il file usa solo i moduli di Node. Su Vercel la radice del progetto è `frontend-catasto`, e la funzione non riceve né il collegamento dei workspace a `@catasto/shared` né le dipendenze del backend: con import esterni ogni rotta falliva con `ERR_MODULE_NOT_FOUND`.

### 4.1 Impostazioni del progetto

| Impostazione | Valore |
|---|---|
| Root Directory | `frontend-catasto` |
| Framework | Vite |
| Include files outside the Root Directory | attiva (default): la funzione importa `backend-catasto/` |

`vercel.json` instrada `/api/*` e `/health` alla funzione e il resto a `index.html`.

### 4.2 Variabili d'ambiente

| Variabile | Valore |
|---|---|
| `VITE_API_URL` | **non impostata**: sito e API stanno sullo stesso dominio |
| `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | credenziali del database |
| `DB_PORT` | `4000` per TiDB Cloud |
| `DB_SSL` | `true` |
| `TRUST_PROXY` | `1` |
| `SHARED_STATE` | `mysql`: rate limit e invalidazione delle cache condivisi fra le istanze della funzione (serve la migrazione 005) |
| `SEGNALAZIONI_SALT` | la stessa del server Docker, perché il database è condiviso |
| `VISITATORI_STIMATI` | facoltativa, uguale al server Docker |
| `DB_CONNECTION_LIMIT` | facoltativa; default 5 connessioni per istanza della funzione |

La regione delle funzioni è fissata in `vercel.json`: `fra1` (Francoforte), vicino al cluster TiDB. Se il cluster cambia regione va cambiata anche questa: ogni richiesta fa più query, e ognuna paga la distanza.

Le variabili vanno impostate per l'ambiente Production e, se si vogliono anteprime funzionanti, anche per Preview.

### 4.3 Migrazioni

Le applica il workflow `.github/workflows/migrazioni.yml` a ogni merge su `main`, dopo che la CI è passata, con i segreti del §5.2. Si può rilanciare a mano da Actions → Migrazioni → Run workflow, solo dal `main`.

Vercel pubblica il nuovo codice in parallelo, senza aspettare: per qualche minuto codice e schema possono essere di versioni diverse. Perciò ogni migrazione deve funzionare anche con il codice precedente: si aggiungono tabelle e colonne, mentre le rimozioni vanno in un rilascio successivo.

In caso di necessità si applicano da una macchina con il repository, puntando al database di produzione:

```bash
DB_HOST=<host> DB_PORT=4000 DB_USER=<utente> DB_PASSWORD=<password> DB_NAME=<database> DB_SSL=true npm run db:migrate -w catasto-backend
```

Il runner applica solo i file non ancora registrati in `schema_migrations` e prende un lock, quindi rilanciarlo non fa danni.

### 4.4 Verifica e limiti

`https://<dominio>/health` deve rispondere `{"status":"ok","db":"up"}`. Ogni richiesta dura al massimo 60 secondi (export molto grandi compresi); senza `SHARED_STATE=mysql` il rate limit è in memoria e vale per singola istanza della funzione.

Installazione e build sono fissate in `vercel.json`: `"installCommand": "cd .. && npm ci"` installa dalla radice del monorepo le dipendenze di tutti i workspace (con la sola radice `frontend-catasto` mancherebbero quelle del backend, e il bundle non si compilerebbe), `"buildCommand": "npm run build"` compila sito e backend. Un valore diverso nelle impostazioni del progetto non li sostituisce. Se il backend non si avvia (bundle mancante, variabile d'ambiente non valida come `SHARED_STATE`, dipendenza assente), `api/index.js` non lascia andare in crash la funzione: ogni rotta risponde `503` con `{"error": "Avvio del backend non riuscito"}` e l'errore completo finisce nei log della funzione.

---

## 5. Immagini Docker automatiche

### 5.1 Pubblicazione

`.github/workflows/docker.yml` costruisce e pubblica su Docker Hub `ipavon/catasto1427` (sito e API in un'unica immagine) a ogni push su `main`, **dopo** che la CI (`ci.yml`) è passata. L'immagine ha due tag: `latest` e lo SHA corto del commit.

### 5.2 Configurazione dei segreti

Configurazione una tantum, in GitHub → Settings → Secrets and variables → Actions:

- `DOCKERHUB_USERNAME`: utente Docker Hub (`ipavon`)
- `DOCKERHUB_TOKEN`: access token creato su Docker Hub → Account settings → Personal access tokens, con permesso *Read & Write*
- `TIDB_HOST`, `TIDB_USER`, `TIDB_PASSWORD`, `TIDB_DB`: per le migrazioni (§4.3), le stesse credenziali di Vercel. Se in TiDB Cloud l'accesso è limitato per IP, va aperto anche ai runner di GitHub Actions, che non hanno indirizzi fissi.

### 5.3 Avvio manuale

Il workflow si può lanciare anche a mano da Actions → Docker images → Run workflow. Attenzione: avviato a mano pubblica `:latest` dal ramo scelto senza passare dalla CI, quindi va usato solo su `main`.

---

## 6. Risoluzione dei problemi

### 6.1 Sintomi, cause e soluzioni

| Sintomo | Causa probabile | Soluzione |
|---|---|---|
| La ricerca risponde "Internal Server Error" (sviluppo) | migrazioni non eseguite (`fuoco_segnature` mancante) | `npm run db:migrate -w catasto-backend` |
| La mappa dice «Le coordinate dei luoghi non sono ancora caricate nel database (migrazioni 006 e 007)» | la tabella `luoghi_geo` non esiste nel database a cui si collega il backend: migrazioni non applicate (sviluppo, Vercel) o tabella persa in un trasferimento del database | sviluppo: `npm run db:migrate -w catasto-backend`; Docker: `docker compose exec app node backend-catasto/dist/scripts/migrate.js`; Vercel: §4.3. Se il runner risponde `↩️ 006_luoghi_geo.sql (già applicata)` ma la tabella manca, vedi sotto |
| Il runner dice «già applicata» ma la tabella della migrazione non esiste | `schema_migrations` è stata copiata senza la tabella (dump parziale) | cancellare le righe delle migrazioni interessate, per esempio `DELETE FROM schema_migrations WHERE name IN ('006_luoghi_geo.sql','007_luoghi_geo_automatici.sql');`, e rilanciare le migrazioni |
| Il container del backend si riavvia di continuo | una migrazione fallisce all'avvio | `docker compose logs app`, riga `❌ … fallita` |
| `/health` risponde `503` | il backend non raggiunge il database | controllare le variabili `DB_*`, lo stato del cluster in TiDB Cloud e `docker compose logs app` |
| Porta già occupata | un altro servizio usa 1427, 3005 o 3306 | liberare la porta o cambiarla in `docker-compose.yml` (1427) o `docker-compose.dev.yml` (3306) |
| Nei log `SEGNALAZIONI_SALT non configurato` | manca la variabile | impostarla in `.env` e riavviare, o su Vercel e ripubblicare; le segnalazioni intanto arrivano lo stesso |
| Il backend non parte: "valore di esempio pubblicato nel repository" | un segreto ha ancora il valore di `.env.prod.example` | impostare un valore casuale (`openssl rand -hex 32`) nella variabile indicata e riavviare |
| I filtri mostrano valori vecchi dopo un reimport | opzioni in cache nel backend (dato derivato, fino a `FILTERS_CACHE_TTL`, di default un'ora) | `POST /api/admin/cache` con un token della redazione (vedi `docs/backend.md`), oppure `docker compose restart app` |
| Il visore delle carte non carica le carte (errore) | il Portale Archivi Nazionali non risponde (502 nei log del backend) | riprovare più tardi; resta il link al sito originale |
| Troppe richieste (`429`) | rate limit per IP | con un proxy davanti, verificare `TRUST_PROXY` |
| Errori di tipo in build | `@catasto/shared` non ricompilato | `npm run build -w @catasto/shared` |

### 6.2 Ripartire da un database di sviluppo pulito

```bash
docker compose -f docker-compose.dev.yml down -v   # cancella il solo database di sviluppo
docker compose -f docker-compose.dev.yml up -d     # reimporta init/Catasto.sql
npm run db:migrate -w catasto-backend
```

---

## 7. Riferimenti e fonti

- Herlihy, David, e Christiane Klapisch-Zuber. *Les Toscans et leurs familles. Une étude du catasto florentin de 1427*. Paris: Presses de la Fondation nationale des sciences politiques – Éditions de l'EHESS, 1978.
- Dati digitalizzati (origine del dump `Catasto.sql`): ACRH, <https://journals.openedition.org/acrh/7458>.
- Immagini delle carte mostrate dal visore: Archivio di Stato di Firenze, Portale Archivi Nazionali, servizio IIIF.

---

## 8. Registro delle modifiche

| Versione | Data | Autore | Descrizione |
|---|---|---|---|
| 1.x | — | — | Versioni precedenti, senza registro |
| 2.0 | 2026-10-29 | Pasquale Ruotolo | Riscrittura secondo CAT-DOC-00 e traduzione inglese |
| 2.1 | 2026-11-01 | Pasquale Ruotolo | Immagine Docker unica (`app`), produzione su Vercel (§4), allineamento del database da TiDB (§3.7), `TRUST_PROXY` secondo il caso |
| 2.2 | 2026-11-01 | Pasquale Ruotolo | Rimando a CAT-DOC-07 per le altre piattaforme |
| 2.3 | 2026-11-01 | Pasquale Ruotolo | Vercel: il backend della funzione è compilato in un solo file con `@catasto/shared` (§4) |
| 2.4 | 2026-11-01 | Pasquale Ruotolo | Vercel: comando di build in `vercel.json`, errore di avvio del backend in risposta (503) e nei log (§4.3) |
| 2.5 | 2026-11-02 | Pasquale Ruotolo | Vercel: dipendenze npm del backend nel bundle della funzione, installazione dalla radice del monorepo (§4) |
| 2.6 | 2026-11-02 | Pasquale Ruotolo | Vercel: migrazioni da applicare a mano (§4.3, la verifica passa a §4.4); mappa senza coordinate e `schema_migrations` senza tabelle in §6.1 |
| 2.7 | 2026-12-27 | Pasquale Ruotolo | Database unico su TiDB per Docker e Vercel: compose senza MySQL (§3), copia e passaggio dal MySQL del server (§3.7, §3.8), migrazioni dalla CI (§4.3, §5.2), MySQL di sviluppo con `docker-compose.dev.yml` (§2.3) |
| 2.8 | 2026-12-27 | Pasquale Ruotolo | Utente limitato per i siti e `MIGRATE_ON_START` (§3.7; copia e passaggio diventano §3.8 e §3.9); funzioni di Vercel a Francoforte (§4) |
| 2.9 | 2026-12-27 | Pasquale Ruotolo | Copia di TiDB senza `--single-transaction`, che TiDB Cloud rifiuta (§3.8) |
| 2.10 | 2026-12-27 | Pasquale Ruotolo | Accessi al pannello `/admin` e permesso su `modifiche` (§3.7); rimosso `ADMIN_TOKEN` (§2.3, §3, §4, §6.1) |
| 2.11 | 2026-12-27 | Pasquale Ruotolo | Tolte le variabili di FormSubmit e dei link di moderazione (§2.3, §3, §4, §6.1); permessi su `segnalazione_immagini`, `fuochi` e `parenti` (§3.7) |
| 2.12 | 2026-12-27 | Pasquale Ruotolo | Primo admin e permessi per redattori e statistiche (§3.7); copia senza le tabelle dei visitatori (§3.8); `VISITATORI_STIMATI` (§3.2, §4) |
| 2.13 | 2026-12-27 | Pasquale Ruotolo | Permesso `DELETE` su `redattori`, comando `riattiva` (§3.7) |
