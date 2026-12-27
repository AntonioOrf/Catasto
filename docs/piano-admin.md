# Backoffice `/admin` e database unico: piano di lavoro

| Campo | Valore |
|---|---|
| Titolo | Backoffice `/admin` e database unico: decisioni e piano di lavoro |
| Versione | 0.15 |
| Data | 2026-12-27 |
| Stato | Bozza |
| Classificazione | Interno |
| Responsabili | Antonio Orfitelli, Pasquale Ruotolo |
| Lingua | Italiano (identificativo e traduzione inglese all'approvazione) |
| Documenti collegati | [Installazione](guides.md) · [Backend e API](backend.md) · [Portabilità](portabilita.md) |

## 1. Scopo e destinatari

Per chi sviluppa e per la redazione. Traduce le richieste sul backoffice in requisiti verificabili, fissa le decisioni di architettura e divide il lavoro in PR indipendenti.

## 2. Situazione di partenza

Letta dal codice (`dec41f2`) e dal database TiDB il 2026-12-27.

| Fatto | Conseguenza |
|---|---|
| 24 segnalazioni in tutto: 23 segnature e 1 dato errato. Le 11 segnature ancora da moderare sono la stessa, inviata 11 volte (fuoco 22739) | Il lavoro frequente è la moderazione delle segnature: viene per prima. L'elenco deve mostrare i doppioni |
| Sul MySQL del server l'unica segnalazione che manca a TiDB è una prova; i dati storici sono identici | Nel passaggio non c'è nulla da trasferire |
| Sito e migrazioni non hanno utenti del database distinti | Il sito deve usarne uno limitato (§4.5) |
| Il compose fissa `DB_HOST=db`; Vercel usa TiDB | Ciò che si modera su un sito non arriva all'altro |
| Su Vercel le migrazioni si lanciano a mano. TiDB le ha tutte (26 su 26) | Nessun arretrato, ma il passo si può dimenticare |
| La CI prova le query solo su MySQL 8.0, mentre Vercel usa TiDB | Le differenze emergono in produzione (è successo con la 008) |
| Il `.env` di sviluppo esaminato punta a TiDB | Una prova di scrittura in locale tocca dati veri |
| Accettare un `dato_errato` o una `localizzazione` cambia solo lo stato | Ogni correzione richiede una migrazione (025, 026) o un CSV |
| `ADMIN_TOKEN` è unico e condiviso; i responsabili sono due | Oggi non si può sapere chi ha deciso |

## 3. Requisiti

| # | Richiesta | È soddisfatta quando |
|---|---|---|
| R1 | Un solo database | Una segnatura accettata da un sito compare sull'altro entro 30 secondi |
| R2 | Accesso personale | Ogni redattore ha un proprio token, revocabile senza toccare gli altri |
| R3 | Moderazione | Elenco con filtri per stato e tipo, conteggi, ricerca; dettaglio con valori a confronto, scheda e carta; nota interna |
| R4 | Accetta e applica | Il dato cambia nella stessa transazione dello stato; se nel frattempo è cambiato, risposta 409 e nessuna scrittura |
| R5 | Annullamento | Un clic ripristina il valore precedente e lascia traccia di entrambe le operazioni |
| R6 | Registro | Per ogni modifica: chi, quando, prima, dopo, segnalazione d'origine |
| R7 | Luoghi | Il punto si sposta sulla mappa; elenco dei luoghi incerti o non revisionati |
| R8 | Traduzioni | Elenco delle etichette senza inglese, modificabili sul posto |
| R9 | Stato del sistema | Migrazioni mancanti visibili; pulsante per la cache |
| R10 | Dati personali | Email e hash dell'IP cancellati 6 mesi dopo la decisione |
| R11 | Due ruoli | Un redattore base modera e corregge; un admin fa lo stesso e gestisce redattori e sistema. Una richiesta riservata agli admin fatta da un base riceve 403, anche fuori dal pannello |
| R12 | Gestione dei redattori | Un admin aggiunge, rinomina, cambia ruolo, sospende, riattiva e rigenera il token senza riga di comando. Resta sempre almeno un admin attivo |
| R13 | Visitatori | Per giorno: visite, visitatori stimati, pagine, lingua, dispositivo, sito di provenienza; valgono insieme per Vercel e server Docker |
| R14 | Utilizzo | Quante ricerche, filtri usati, ricerche senza risultati, schede aperte, esportazioni, uso di mappa e banco. Mai il testo cercato |
| R15 | Lavoro della redazione | Segnalazioni in attesa e la più vecchia, tempi di decisione, esiti, correzioni nel tempo |
| R16 | Qualità dei dati | Quanto manca: fuochi senza segnatura, luoghi non localizzati o non revisionati, età assenti, etichette senza inglese |

Fuori ambito: editor delle pagine, modifica dei fuochi senza motivazione, SQL o migrazioni dal browser, correzione dei parenti (oggi non segnalabili).

## 4. Decisioni

### 4.1 Database unico: TiDB

| Opzione | Pro | Contro |
|---|---|---|
| **A. TiDB per entrambi (scelta)** | Il codice lo supporta già; spariscono sincronizzazione e MySQL da gestire sul server | Il server Docker dipende dalla rete e dalle quote di TiDB Cloud |
| B. MySQL del server per entrambi | Nessun servizio esterno | Il database va esposto a internet per Vercel |
| C. Due database con export delle correzioni | Siti indipendenti | Conflitti da gestire per sempre: il contrario di semplificare |

Il compose di produzione contiene solo il servizio `app`, con le credenziali di TiDB obbligatorie e `SHARED_STATE=cache`: condivide con Vercel l'invalidazione delle cache e tiene in memoria i rate limit, che nel database costerebbero fino a quattro query remote per richiesta. Vercel, che ha più istanze, usa `mysql`. Il MySQL di sviluppo sta in `docker-compose.dev.yml`. Il codice continua a funzionare su MySQL 8: il trasferimento all'ateneo ([Portabilità](portabilita.md)) resta un dump e un import.

`SEGNALAZIONI_SALT` deve essere uguale sui due siti: serve ai limiti anti-abuso.

### 4.2 Migrazioni: le applica la CI

Un job su `main`, dopo i test, esegue `db:migrate` su TiDB con credenziali custodite nei segreti di GitHub. Il lock già presente evita conflitti con l'avvio del container. Vercel pubblica in parallelo al job, quindi ogni migrazione deve essere **additiva**: colonne e tabelle nuove prima, rimozioni in un rilascio successivo.

### 4.3 Accesso: un token personale per redattore

- Tabella `redattori` (`id`, `nome`, `token_hash`, `attivo`). Il token è casuale (32 byte); nel database va solo lo SHA-256.
- `npm run db:redattore -- aggiungi "Nome"` crea il redattore e mostra il token una volta. `revoca` lo disattiva.
- La pagina di accesso scambia il token con un cookie `HttpOnly; Secure; SameSite=Strict; Path=/api/admin`, valido 30 giorni.
- Un solo middleware, `requireRedattore`, accetta cookie o `Authorization: Bearer` e mette l'autore in `res.locals`.

`ADMIN_TOKEN` viene rimosso, così resta un solo modo di autenticarsi. Rispetto a utente e password si evitano recupero, regole di complessità e tabella delle sessioni. Limite accettato: uscire cancella il cookie ma non invalida il token; se è compromesso va revocato.

Con `Secure`, l'accesso funziona solo in HTTPS: sulla porta 1427 senza proxy TLS il pannello non è utilizzabile. È voluto, e con un database unico basta usare il sito Vercel.

### 4.4 Correzioni: scrittura sul dato più registro unico

| Opzione | Pro | Contro |
|---|---|---|
| **A. Si aggiorna `fuochi` e si registra prima/dopo (scelta)** | Ricerca, filtri, statistiche, mappa ed export restano invariati | Il valore originale si legge dal registro |
| B. Correzioni sovrapposte in lettura | `fuochi` resta identica al dump | Ogni query, ordinamento e indice deve tenerne conto |

Una sola tabella, `modifiche`, in sola aggiunta, vale per tutto il pannello:

```sql
-- 027
CREATE TABLE IF NOT EXISTS redattori (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome       VARCHAR(100) NOT NULL,
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  attivo     TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_redattori_token (token_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS modifiche (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  entita          ENUM('fuoco','parente','luogo','traduzione','segnalazione') NOT NULL,
  chiave          VARCHAR(330) NOT NULL,   -- ID_Fuochi, parenti.ID, id_registrazione, tabella|etichetta|lingua
  etichetta       VARCHAR(255) NULL,       -- nome al momento della modifica
  campo           VARCHAR(64)  NOT NULL,   -- per i luoghi 'posizione', con lat, lng e certezza in JSON
  valore_prima    TEXT NULL,
  valore_dopo     TEXT NULL,
  motivo          VARCHAR(500) NULL,
  origine         ENUM('pannello','email','migrazione') NOT NULL,
  id_segnalazione INT UNSIGNED NULL,
  id_redattore    INT UNSIGNED NULL,       -- solo per origine 'pannello'
  annulla_id      INT UNSIGNED NULL,       -- modifica annullata da questa riga
  created_at      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (id),
  UNIQUE KEY uq_modifiche_annulla (annulla_id),
  KEY idx_modifiche_entita (entita, chiave, campo),
  KEY idx_modifiche_segnalazione (id_segnalazione),
  KEY idx_modifiche_redattore (id_redattore),
  CONSTRAINT fk_modifiche_segnalazione FOREIGN KEY (id_segnalazione) REFERENCES segnalazioni (id),
  CONSTRAINT fk_modifiche_redattore FOREIGN KEY (id_redattore) REFERENCES redattori (id),
  CONSTRAINT fk_modifiche_annulla FOREIGN KEY (annulla_id) REFERENCES modifiche (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 028
ALTER TABLE segnalazioni ADD COLUMN nota_interna TEXT NULL;
-- 029
ALTER TABLE segnalazioni ADD COLUMN decisa_at TIMESTAMP NULL DEFAULT NULL;
-- 030
UPDATE segnalazioni SET decisa_at = updated_at, updated_at = updated_at
 WHERE stato IN ('accettata','respinta') AND decisa_at IS NULL;
```

Scelte dello schema:

- **Un `ALTER` per file.** Il DDL non si annulla: un file interrotto a metà non si potrebbe rilanciare.
- **`decisa_at`** sostituisce `updated_at` per scegliere la segnatura da ripristinare e per i 6 mesi di R10. Durante il rilascio il codice legge `COALESCE(decisa_at, updated_at)`.
- **Ordine del registro:** `created_at`, poi `id`. Su TiDB gli `id` saltano e fra nodi diversi possono non seguire il tempo.
- **Niente `CHECK`:** su TiDB sono disattivati. La coerenza fra `origine` e `id_redattore` la garantisce il model.
- **Chi ha lavorato si revoca, non si cancella:** il registro lo cita. Si elimina solo chi non ha mai fatto nulla.

Regole:

1. **Valore atteso.** Il client rimanda il valore grezzo letto all'apertura. Il server blocca la riga e confronta in Node con `===`: la collation SQL ignora maiuscole e accenti e nasconderebbe un conflitto. Se è diverso risponde 409. Non si usa `segnalazioni.valore_attuale`, che è un'etichetta scritta dal browser di chi segnala.
2. **Campi ammessi.** Quelli di `CAMPI_CORREGGIBILI` (`packages/shared/src/campi.ts`): nome, volume, foglio, i cinque economici, le voci a elenco e i cinque dati di ogni membro della famiglia. Volume e foglio sono interi nel database: «536v» viene rifiutato con un messaggio. Le voci a elenco si scelgono dal menu.
3. **Località.** Serie, quartiere, piviere e popolo dipendono da `id_registrazione`: correggerli significa spostare il fuoco. Per ora si accettano senza applicare, con nota obbligatoria.
4. **Annullare** scrive una nuova riga e ripristina il valore solo se quello attuale è ancora `valore_dopo`.
5. **Imponibile.** Vale `max(fortune − deduzioni, 0)` in 60.969 fuochi su 60.976. Chi corregge fortune o deduzioni vede l'imponibile ricalcolato e lo conferma; le due correzioni vanno nella stessa transazione. Le 7 eccezioni (13105, 15596, 32644, 32880, 36146, 39476, 50875) sono da verificare sulla fonte.
6. **Niente email.** Notifiche e link Accetta/Respingi sono stati rimossi: si modera e si corregge solo dal pannello e dal sito.

Le quattro correzioni delle migrazioni 025 e 026 vengono registrate in `modifiche` con la migrazione che crea la tabella. Uno script che riapplica le modifiche dopo un reimport si scrive solo quando un reimport è in programma: il registro contiene già ciò che serve.

### 4.5 Permessi sul database

Due utenti TiDB: quello completo solo nei segreti della CI, per le migrazioni; uno limitato per i siti, con `SELECT` su tutto e scrittura sulle sole tabelle applicative. Su `modifiche` ha solo `INSERT`: il registro resta così in sola aggiunta anche in caso di errore del codice.

L'utente si crea come nella guida, §3.7. `INSERT` su `modifiche` serve dalla PR 2, che registra le decisioni. Con le PR 3, 4 e 5 gli servono anche:

```sql
GRANT UPDATE ON <database>.fuochi                    TO '<prefisso>.catasto_app'@'%';
GRANT UPDATE ON <database>.luoghi_geo                TO '<prefisso>.catasto_app'@'%';
GRANT INSERT, UPDATE ON <database>.traduzioni_lookup TO '<prefisso>.catasto_app'@'%';
```

Con l'utente limitato il container non può applicare le migrazioni: si avvia con `MIGRATE_ON_START=false`.

### 4.6 Errori nei dati

Cercati su TiDB in sola lettura il 2026-12-27. Nulla è ancora stato corretto.

**Il database è una copia fedele del [file pubblicato](https://journals.openedition.org/acrh/7465?file=1)** (`catasto_donnees.xls`). Confrontate tutte le 60.976 famiglie e i 270.614 membri: coincidono volumi, carte, importi, voci a elenco, sesso, età, stato civile e parentela. Le uniche differenze sono correzioni volute: 4 nomi (025, 026) e 18 fuochi con un codice di luogo errato nel file (31649–31652 e 14 fuochi della serie 24), giusti nel database secondo la tabella delle località. Gli errori qui sotto sono quindi **già nel file pubblicato**, che non basta a correggerli: serve la carta d'archivio o un'altra edizione digitale dei dati.

**A. Età del decimo membro (errore sistematico, all'origine).** Nel file pubblicato la colonna `A10` è vuota per 2.213 decimi membri su 3.461; nelle altre posizioni da 6 a 13 non è mai vuota, perché l'età non dichiarata ha il codice 79. Quelle 2.213 età sono quindi perse, non «non dichiarate». Anche le 1.248 presenti sono sospette: dei 23 «sposati» sotto i 10 anni, 22 sono decimi membri. Le età perse non si possono dedurre e non vanno stimate.

Campione per la verifica sul manoscritto: famiglie di Firenze 1427 in cui manca **solo** l'età del decimo membro.

| Fuoco | Nome | Volume | Carta | Membri | Decimo membro |
|---|---|---|---|---|---|
| 38 | Andrea Lippaccio Bardi | 64 | 94 | 12 | femmina, nubile |
| 75 | Niccolò Francesco Falconi | 64 | 169 | 11 | maschio, stato civile indeterminato |
| 85 | Stefano Piero Deltovaglio | 64 | 190 | 13 | femmina, sposata |
| 225 | Domenico Tommaso Moscardi | 64 | 261 | 12 | femmina, nubile |
| 565 | Antonio Tommaso Rossi | 65 | 30 | 11 | femmina, nubile |
| 629 | Guido Tommaso Deti | 65 | 163 | 11 | femmina, nubile |

**B. Refusi quasi certi**

| Fuoco | Campo | Ora | Proposta | Indizio |
|---|---|---|---|---|
| 12612 | nome | DOMENICO SAL5I | da leggere | cifra nel nome |
| 33262 | nome | AGNO3O LANZA | AGNOLO LANZA | cifra nel nome |
| 33294 | nome | GIOVA5NI TONIO | GIOVANNI TONIO | cifra nel nome |
| 29329 | carta | 3471 | 347 | è fra le carte 346 e 348 |
| 56774 | volume | 170 | 270 | i fuochi vicini sono nel 270, carte 169 e 171 |

**C. Da verificare sulla fonte**

| Casi | Fuochi | Dubbio |
|---|---|---|
| 1 | 59760 | Volume 272, carta 723, fra fuochi del volume 271 |
| 1 | 54719 | Volume 228, carta 0; il fuoco seguente è nel 229, carta 1 |
| 1 | 58044 | Credito 25 ma fortune 0 |
| 7 | 13105, 15596, 32644, 32880, 36146, 39476, 50875 | Imponibile diverso da fortune meno deduzioni |
| 11 | 23203, 25136, 25374, 25414, 27119, 27633, 29700, 47041, 53851, 55157, 55656 | Un numero saltato fra i membri: forse una persona manca |
| 14 coppie | 19557/19586, 39493/39512, 23114/23116, 19585/19614, 46198/46199, 39490/39513, 39477/39497, 12229/12230, 39475/39496, 27027/27028, 19584/19613, 39480/39503, 19558/19587, 22832/22834 | Stesso nome, carta, luogo e importi; in 8 coppie coincide anche la famiglia. Possibili doppioni |

**D. Luoghi: nessun fuoco risulta nel luogo sbagliato.** I codici dei fuochi sono stati confrontati con la [tabella delle località pubblicata](https://journals.openedition.org/acrh/7464?file=1): 1.732 luoghi su 1.740 coincidono per codice e nome (confronto automatico, con tolleranza sulle grafie). Gli altri 8 (197, 203, 529, 1398, 1452, 1543, 1606, 1611) hanno un codice omesso o errato nella tabella pubblicata, e l'ordine delle righe conferma il portale.

**Codici originali.** `t_mappa_conversione` è slittata e dà codici diversi per 514 luoghi. Resta intatta come documento del dump: l'export legge già i codici dai fuochi (PR 1).

**Non sono errori:** 549 fuochi senza membri, da non completare senza la fonte; 1.429 nomi con uno spazio doppio, che la ricerca gestisce già.

### 4.7 Ruoli e gestione dei redattori

| Funzione | Base | Admin |
|---|---|---|
| Segnalazioni, Modifica i dati, Dati modificati | sì | sì |
| Statistiche: visitatori, utilizzo, lavoro della redazione, qualità dei dati | sì, solo totali | sì, anche per redattore |
| Redattori: elenco, aggiunta, ruolo, sospensione, token | no | sì |
| Stato del sistema e svuotamento della cache | no | sì |

- **Un campo, non una tabella di permessi.** `redattori.ruolo` vale `base` o `admin`; chi c'è già resta `base`. Con due ruoli fissi i permessi configurabili sarebbero solo complessità.
- **Il primo admin si nomina da terminale**, una volta sola: `db:redattore -- ruolo <id> admin`. È anche la via d'uscita se tutti gli admin perdono il token. Nessuna migrazione sceglie una persona.
- **Il controllo sta nel server.** `requireAdmin` segue `requireRedattore` su un solo gruppo di rotte. Il pannello nasconde le schede, ma non è quello a proteggerle.
- **Token.** Alla creazione e alla rigenerazione si vede una volta, con un pulsante per copiarlo. Rigenerarlo chiude subito gli accessi con quello vecchio. Riattivare un redattore sospeso genera sempre un token nuovo.
- **Nessuno si chiude fuori.** Un admin non cambia il proprio ruolo e non si sospende. Il controllo sull'ultimo admin blocca le righe degli admin attivi nella transazione: due admin che si declassano a vicenda nello stesso momento non possono riuscirci entrambi.
- **Niente cancellazione:** il registro cita i redattori. Si sospendono.
- **Tracce.** Ogni operazione scrive in `modifiche` con `entita = 'redattore'`: chi, su chi, prima e dopo, mai il token. **Dati modificati** non le mostra; le vedono gli admin nella scheda Redattori.
- **Ultimo accesso.** `redattori.ultimo_accesso` si aggiorna al massimo ogni 5 minuti, perché il pannello aperto interroga il server ogni 10 secondi.

**Conseguenza sulla sicurezza.** Finora il sito non poteva creare accessi, nemmeno se compromesso: `redattori` era in sola lettura per l'utente limitato (§4.5). La gestione dal pannello toglie questa barriera, e il token di un admin vale di più. In cambio non serve più dare l'utente completo del database a chi gestisce la redazione. All'utente limitato servirà:

```sql
GRANT INSERT, UPDATE, DELETE ON <database>.redattori TO '<prefisso>.catasto_app'@'%';
GRANT INSERT, UPDATE ON <database>.statistiche_giorno TO '<prefisso>.catasto_app'@'%';
GRANT INSERT, UPDATE, DELETE ON <database>.visitatori_giorno TO '<prefisso>.catasto_app'@'%';
GRANT INSERT, UPDATE, DELETE ON <database>.visitatori_sale   TO '<prefisso>.catasto_app'@'%';
```

### 4.8 Statistiche di visita e utilizzo

Oggi non si raccoglie nulla: i numeri partono dal giorno della pubblicazione e il passato non si ricostruisce. Lavoro della redazione e qualità dei dati, invece, si calcolano subito dalle tabelle esistenti.

| Opzione | Pro | Contro |
|---|---|---|
| **A. Contatori propri nel database (scelta)** | Valgono per entrambi i siti; nessun cookie e nessun servizio esterno; si leggono nel pannello | Codice da mantenere; niente percorsi di navigazione |
| B. Vercel Web Analytics | Pronto in pochi minuti | Non vede il server Docker; dati presso terzi; pannello separato |
| C. Matomo o Umami sul server | Completo e maturo | Un altro servizio e un altro database da aggiornare, contro R1 |

**Raccolta.** Il sito tiene in memoria gli eventi e li manda insieme con `sendBeacon` quando la pagina passa in secondo piano: `POST /api/visite`. Non passano dai contatori:

- il testo cercato e i nomi: di una ricerca si registra solo quali filtri erano attivi;
- i redattori collegati, il pannello e i robot che si dichiarano;
- l'indirizzo completo di provenienza: resta solo il dominio.

**Conservazione.** Solo totali per giorno (fuso di Roma), senza righe per singola visita:

```sql
-- un file per ogni istruzione, come al §4.4
ALTER TABLE redattori ADD COLUMN ruolo ENUM('base','admin') NOT NULL DEFAULT 'base';
ALTER TABLE redattori ADD COLUMN ultimo_accesso TIMESTAMP NULL DEFAULT NULL;
ALTER TABLE modifiche MODIFY COLUMN entita
  ENUM('fuoco','parente','luogo','traduzione','segnalazione','redattore') NOT NULL;

CREATE TABLE IF NOT EXISTS statistiche_giorno (
  giorno DATE         NOT NULL,
  evento VARCHAR(32)  NOT NULL,             -- da un elenco chiuso in packages/shared
  valore VARCHAR(100) NOT NULL DEFAULT '',  -- pagina, filtro, formato, dominio
  totale INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (giorno, evento, valore)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**Visitatori stimati.** Senza cookie, due visite della stessa persona si riconoscono solo da IP e browser. Per il solo giorno in corso si conserva un hash di IP e browser con una chiave casuale, in `visitatori_giorno`; la chiave sta in `visitatori_sale`. Il giorno dopo hash e chiave si cancellano e resta il numero. Limiti da scrivere accanto al dato:

- è una stima: una scuola dietro un solo IP con lo stesso browser conta per uno;
- i visitatori di un mese non si possono sapere: si mostra la media giornaliera.

L'hash, finché esiste, è un dato personale. Prima di attivare questa parte la redazione aggiorna l'informativa e chiede conferma al responsabile della protezione dei dati. Il dump notturno esclude le due tabelle, altrimenti le copie conserverebbero ciò che il sito cancella. Le sole visite, senza hash, non hanno bisogno di riconoscere nessuno.

**Abusi e costi.** `/api/visite` è pubblica: accetta solo eventi dell'elenco, al massimo 50 per invio, e ha un limite proprio fuori da `apiLimiter`. Oltre 200 domini di provenienza al giorno i successivi finiscono in «altro». Un errore qui non deve mai toccare chi naviga: la risposta è sempre vuota. Con un invio per visita, e non uno per clic, le scritture su TiDB restano poche.

## 5. Struttura

### 5.1 API

Tutto sotto `/api/admin`, con limitatore, autenticazione e `Cache-Control: no-store` montati una volta sola.

| Metodo e percorso | Funzione | PR |
|---|---|---|
| `POST` · `GET` · `DELETE /sessione` | accesso, redattore corrente, uscita | 2 |
| `GET /segnalazioni?stato&tipo&q&page` | elenco, totale e conteggi per stato | 2 |
| `GET /segnalazioni/:id` | dettaglio con valore attuale letto dal database | 2 |
| `PATCH /segnalazioni/:id` | `{ stato, stato_atteso, nota_interna?, chiudi_copie? }` | 2 |
| `GET` · `PATCH /fuochi/:id` | valori grezzi, liste e storico; correzione | 3 |
| `POST /cache` | svuota le cache di tutte le istanze | 2 |
| `GET /modifiche` · `POST /modifiche/:id/annulla` | registro e annullamento | 3 |
| `GET /luoghi` · `PATCH /luoghi/:id` | luoghi da rivedere e correzione | 4 |
| `GET /traduzioni` · `PUT /traduzioni` | etichette mancanti e modifica | 5 |
| `GET /stato` | migrazioni, versione | 8 |
| `GET` · `POST /redattori` | elenco; creazione, risponde con il token (solo admin) | 6 |
| `PATCH /redattori/:id` | nome, ruolo, sospensione (solo admin) | 6 |
| `DELETE /redattori/:id` | elimina chi non ha mai lavorato (solo admin) | 6 |
| `POST /redattori/:id/token` | token nuovo; riattiva se sospeso (solo admin) | 6 |
| `POST /api/visite` | contatori, pubblica e fuori da `/api/admin` | 7 |
| `GET /statistiche?dal&al` | visitatori, utilizzo, redazione, qualità dei dati | 7, 8 |

`GET` e `PATCH /api/segnalazioni` e `POST /api/filters/cache/invalidate` vengono rimossi: li sostituiscono queste rotte. L'invio pubblico non cambia.

### 5.2 Backend

```
routes/admin.routes.ts            router unico
middlewares/redattore.middleware.ts
models/modifiche.model.ts         unica scrittura sul registro
services/correzione.service.ts    applica(); annulla() da scrivere
scripts/redattore.ts
```

`SegnalazioneService.updateStato` resta l'unico punto in cui cambia lo stato. La correzione è una richiesta a parte, legata alla segnalazione da `id_segnalazione`: così si corregge anche dal sito, senza segnalazione. Dopo il commit, `invalidateCaches()`.

### 5.3 Frontend

`/admin` è una rotta caricata a parte, `noindex`, solo in italiano; il collegamento nel menu del sito compare a chi è collegato. Le sezioni, in un menu del pannello, sono:

| Sezione | Contenuto | Chi |
|---|---|---|
| Segnalazioni (apertura predefinita) | stati e **Dati modificati**, come oggi | tutti |
| Statistiche | periodo a scelta (7, 30, 90 giorni, un anno) con confronto sul periodo precedente; visitatori, utilizzo, redazione, qualità dei dati; esportazione CSV | tutti |
| Redattori | nome, ruolo, stato, ultimo accesso, decisioni e correzioni fatte; storia delle operazioni | admin |
| Sistema | versione, migrazioni, database, cache | admin |
| Luoghi, Traduzioni | PR 4 e 5 | tutti |


- **Segnalazioni:** elenco a sinistra, dettaglio a destra; dopo una decisione si passa alla successiva. Per le segnature la carta d'archivio è già aperta accanto alla proposta.
- Si riusano `ArchivioViewerModal`, `Tabs`, `Pagination` e `MappaLeaflet`.
- Il client usa percorsi relativi; in sviluppo un proxy di Vite verso la porta 3005 mantiene il cookie sulla stessa origine.

## 6. Piano delle PR

Ogni PR si può pubblicare da sola.

### PR 1. Database unico
- [x] Confronto fra il MySQL del server e TiDB: nulla da trasferire
- [x] Sul server Docker: backup, poi passaggio (guida, §3.9)
- [x] Rate limit in memoria sul container, parenti nell'ordine della fonte, codici originali corretti nell'export dei luoghi
- [x] Compose come al §4.1; `.env.prod.example` e guide aggiornati
- [x] Test di integrazione anche su TiDB nella CI
- [x] Job delle migrazioni (§4.2)
- [x] Segreti `TIDB_*` fra gli Actions secrets di GitHub
- [ ] `.env` di sviluppo su MySQL locale, caricato da un dump di TiDB senza email né hash IP
- [ ] **Verifica:** una segnalazione inviata da un sito si legge dall'altro

### PR 1b. Permessi ed elenco
- [x] Avvio del container senza migrazioni, su richiesta (`MIGRATE_ON_START=false`)
- [ ] Utente limitato su Vercel e server (guida, §3.7)
- [x] Elenco dei fuochi: paginazione prima dei join. Offset 50.000 da 1,6 a 0,4 secondi; l'indice sul nome non serve più
- [x] Funzioni di Vercel a Francoforte (`fra1`), vicino a TiDB: erano a Washington e ogni query attraversava l'Atlantico
- [ ] **Verifica:** con l'utente limitato il sito funziona e un `DROP` viene rifiutato

### PR 2. Accesso e segnalazioni
- [x] Migrazioni 027–030 (§4.4), con le quattro correzioni già fatte registrate in `modifiche`
- [x] Script `db:redattore`, middleware, sessione, rotte `/api/admin`
- [x] Pagina di accesso, elenco e dettaglio
- [x] Cancellazione di email e hash IP dopo 6 mesi, eseguita a ogni nuova segnalazione e all'apertura dell'elenco. I 6 mesi si contano da `decisa_at`
- [x] Rimozione di `ADMIN_TOKEN` da codice, compose, manifest e guide
- [ ] **Verifica:** le segnature in attesa si moderano dal pannello, le copie identiche in un solo passaggio; un token revocato riceve 401. Provato in locale; le 11 segnature del fuoco 22739 si chiudono dopo la pubblicazione
- [x] README aggiornato, con una nuova schermata nel repository (`docs/immagini/`)
- [ ] Dopo la pubblicazione: un accesso per ogni redattore (guida, §3.7), poi `ADMIN_TOKEN` tolto da Vercel e dal `.env` del server

### PR 2b. Correzioni dei dati (§4.6)

Dopo la PR 2, così ogni correzione entra in `modifiche` con origine `migrazione`. La CI applica le migrazioni al merge: il backup va fatto **prima del merge**.

- [ ] **Backup di TiDB** con il dump della guida, §3.8. Il file contiene dati personali: fuori dal repository, in un luogo ad accesso limitato
- [ ] **Prova di ripristino:** il dump termina con `-- Dump completed`, si importa in un MySQL 8 vuoto e i conteggi di `fuochi`, `parenti`, `segnalazioni` e `fuoco_segnature` coincidono con TiDB
- [x] Confronto con il file pubblicato: identico, le età del gruppo A mancano anche lì
- [ ] Gruppo A, prima di tutto: leggere sulla carta le sei famiglie del campione (§4.6) e annotare l'età del decimo membro. Se si legge, l'errore è della trascrizione digitale e l'età si può recuperare; se manca anche lì, si rivede l'ipotesi
- [ ] Gruppo A, controllo delle età presenti: leggere anche il fuoco 9712 (donna sposata di 2 anni) e qualche altro «sposato» sotto i 10 anni, per capire se le età rimaste sono affidabili
- [ ] Gruppo A, con l'esito del campione: chiedere ai curatori (acrh/7458) i dati di partenza o recuperare il file completo distribuito dal Data and Program Library Service dell'Università del Wisconsin ([nota di Brown](https://cds.library.brown.edu/projects/catasto/newsearch/note_on_herlihy_files.html)); da accertare se è ancora disponibile e se contiene le età. Se si trova, provarla prima sulle età degli altri membri
- [ ] Gruppo A, se non si trova un'altra edizione: le età si leggono dalle carte e si inseriscono dal pannello, una alla volta e con la carta citata nel motivo.
- [ ] Gruppo A, nel frattempo: distinguere sul sito l'età «assente nei dati digitali» da quella «non dichiarata» e avvisare che le età dei decimi membri sono incerte
- [ ] Lettura della fonte per i gruppi B e C; dove il dubbio resta, non si corregge
- [ ] Migrazione che cambia un valore solo se è ancora quello atteso, come la 026, e scrive prima e dopo in `modifiche`. I doppioni accertati si trattano a parte: nessuna cancellazione in questa PR
- [ ] Test di integrazione su MySQL e TiDB: valori corretti, seconda esecuzione senza effetti, righe con altri valori intatte
- [ ] **Verifica:** le righe cambiate sono quelle dell'elenco; se le età si recuperano, la quota mancante al decimo posto è in linea con le posizioni vicine
- [ ] **Ritorno indietro:** si ripristinano i valori da `modifiche`; il dump serve solo se il registro non basta, perché cancellerebbe le segnalazioni arrivate dopo

### PR 3. Accetta e applica
- [x] Dump periodico di TiDB attivo **prima** di poter scrivere su `fuochi`, che diventa l'originale corretto
- [x] `CorrezioneService` e **Modifica i dati**, dal pannello e dalla scheda sul sito, anche per i membri della famiglia
- [x] Ogni dato della scheda è segnalabile; email obbligatoria; immagine allegata
- [x] Copie in una riga sola, con il motivo; pannello che si aggiorna da solo fra più redattori
- [x] Rimossi notifiche FormSubmit e link di moderazione
- [x] Elenco **Dati modificati**, con autore e provenienza (la scheda Registro del piano)
- [ ] Annullamento di una modifica
- [x] Test su MySQL e TiDB per applicazione e conflitto 409
- [ ] **Verifica:** annullamento e doppio annullamento

### PR 4. Luoghi
- [ ] Elenco filtrabile per certezza e revisione; spostamento del punto; `revisionato = 1` al salvataggio
- [ ] Accetta e applica per le segnalazioni `localizzazione`
- [ ] **Verifica:** il punto spostato compare sulla mappa pubblica entro 30 secondi

### PR 5. Traduzioni
- [ ] Etichette mancanti modificabili sul posto

### PR 6. Ruoli e redattori

Si può fare subito, prima delle PR 4 e 5.

- [x] Migrazioni: `ruolo`, `ultimo_accesso`, `redattore` fra le entità del registro
- [x] `requireAdmin`, rotte `/redattori`, comando `ruolo` in `db:redattore`
- [x] Menu delle sezioni e scheda Redattori
- [x] Permesso su `redattori` nella guida, §3.7
- [x] **Verifica:** un base riceve 403 su ogni rotta degli admin; declassamenti incrociati lasciano un admin; il token vecchio riceve 401 dopo la rigenerazione; fra pubblicazione e migrazione il pannello continua a funzionare
- [ ] Dopo la pubblicazione: `db:redattore -- ruolo <id> admin` per il primo admin

### PR 7. Visite e utilizzo
- [x] `statistiche_giorno`, `POST /api/visite`, invio dal sito
- [x] Sezione Statistiche: visite, pagine, provenienze, ricerche e filtri, esportazioni; CSV
- [x] Visitatori stimati, accesi dopo la conferma sulla privacy: nota in Informazioni aggiornata, copia notturna del server senza le due tabelle, `VISITATORI_STIMATI=true` sui due siti (su Vercel dalla pubblicazione di questa versione)
- [x] **Verifica:** le visite ai due siti si sommano; nessun testo cercato nel database; con `/api/visite` guasta il sito funziona; il giorno dopo hash e chiave non ci sono più

### PR 8. Redazione, qualità dei dati, sistema
- [x] Segnalazioni in attesa, tempi ed esiti, correzioni nel tempo; per redattore solo agli admin
- [x] Indicatori di qualità dei dati
- [x] Sezione Sistema, con il pulsante per la cache
- [x] **Verifica:** ogni numero coincide con una query di controllo su MySQL e TiDB

I CSV di luoghi e traduzioni restano per le importazioni massive.

## 7. Rischi

| Rischio | Contromisura |
|---|---|
| Segnalazioni arrivate sul server dopo il confronto del 27 dicembre | Rifare il confronto a sito fermo; il volume `mysql_data` non si cancella |
| TiDB irraggiungibile: si fermano entrambi i siti | Dump periodico; il dump si importa in un MySQL 8 per ripartire |
| Quote di TiDB Cloud: su Vercel `SHARED_STATE=mysql` scrive a ogni richiesta `/api` | Controllare i consumi prima e una settimana dopo la PR 1 |
| Correzione di massa sbagliata (circa 2.200 età) | Backup provato prima del merge, valore atteso, registro prima/dopo (PR 2b) |
| Errore di moderazione su dati pubblici | Valore atteso, registro e annullamento |
| Token di un admin sottratto: si possono creare accessi | Token nuovo da un altro admin o da terminale; ogni accesso creato resta nel registro |
| Statistiche gonfiate da invii falsi | Elenco chiuso di eventi, limite proprio; i numeri sono indicativi e il pannello lo dice |
| Attività per redattore letta come controllo del lavoro | Solo agli admin e in totali; da comunicare ai redattori |

## 8. Registro delle modifiche

| Versione | Data | Autore | Descrizione |
|---|---|---|---|
| 0.1 | 2026-12-27 | Pasquale Ruotolo | Prima bozza |
| 0.2 | 2026-12-27 | Pasquale Ruotolo | Esito del confronto e dell'analisi dello schema: tabelle riviste (§4.4), permessi (§4.5), PR 1b |
| 0.3 | 2026-12-27 | Pasquale Ruotolo | Errori trovati nei dati (§4.6) e PR 2b per correggerli, con backup preliminare |
| 0.4 | 2026-12-27 | Pasquale Ruotolo | Confronto con il file pubblicato: gli errori dei dati sono all'origine (§4.6, PR 2b) |
| 0.5 | 2026-12-27 | Pasquale Ruotolo | Decimi membri: campione da verificare sul manoscritto e percorso di recupero delle età (§4.6, PR 2b) |
| 0.6 | 2026-12-27 | Pasquale Ruotolo | PR 1 unita; PR 1b: `MIGRATE_ON_START`, elenco più veloce, regione di Vercel (§4.5) |
| 0.7 | 2026-12-27 | Pasquale Ruotolo | Server passato a TiDB; dump notturno di TiDB attivo |
| 0.8 | 2026-12-27 | Pasquale Ruotolo | PR 2: accesso personale e moderazione; `INSERT` su `modifiche` anticipato (§4.5), `chiudi_copie` (§5.1) |
| 0.9 | 2026-12-27 | Pasquale Ruotolo | Correzioni dal pannello e dal sito, anche dei membri; ogni dato segnalabile, email obbligatoria e immagine; rimosso l'inoltro email (§4.4, §5, PR 3) |
| 0.10 | 2026-12-27 | Pasquale Ruotolo | PR 3: elenco **Dati modificati**; resta l'annullamento |
| 0.11 | 2026-12-27 | Pasquale Ruotolo | Ruoli base e admin, gestione dei redattori (§4.7), statistiche (§4.8), PR 6–8; la pagina di stato passa alla PR 8 |
| 0.12 | 2026-12-27 | Pasquale Ruotolo | PR 6, 7 e 8 realizzate; visitatori stimati spenti |
| 0.13 | 2026-12-27 | Pasquale Ruotolo | Eliminazione dei redattori che non hanno mai lavorato |
| 0.14 | 2026-12-27 | Pasquale Ruotolo | Visitatori stimati: conferma sulla privacy ricevuta e nota aggiornata |
| 0.15 | 2026-12-27 | Pasquale Ruotolo | Visitatori stimati accesi |
