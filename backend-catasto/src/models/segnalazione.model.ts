import type { PoolConnection } from "mysql2/promise";
import pool from "../config/db.js";
import { inTransazione } from "../utils/transazione.js";
import {
  isDaModerare,
  STATI_SEGNALAZIONE,
  type DecisioneSegnalazione,
  type Segnalazione,
  type SegnalazioneDettaglio,
  type SegnalazioneRiga,
  type StatoSegnalazione,
  type TipoSegnalazione,
} from "@catasto/shared";
import { ModificheModel, type Modifica } from "./modifiche.model.js";

export interface SegnalazioneRow {
  id_fuoco: number | null;
  id_registrazione: number | null;
  tipo: string;
  campo: string | null;
  valore_attuale: string | null;
  valore_proposto: string | null;
  note: string | null;
  email: string | null;
  ip_hash: string | null;
}

/** Luogo della mappa con la posizione attuale (null se non localizzato o senza luoghi_geo). */
export interface LuogoRiepilogo {
  serie: string | null;
  quartiere: string | null;
  piviere: string | null;
  popolo: string | null;
  lat: number | null;
  lng: number | null;
  certezza: string | null;
  nome_moderno: string | null;
}

/** Nome del luogo per elenchi e moderazione: "serie › quartiere › piviere › popolo". */
const NOME_LUOGO = `CONCAT_WS(' › ', lser.nome_serie, lq.nome_quartiere, lpi.nome_piviere, lpo.nome_popolo)`;
const JOIN_NOMI = `
       LEFT JOIN fuochi f ON f.ID_Fuochi = s.id_fuoco
       LEFT JOIN t_struttura_catastale lts ON lts.id_registrazione = s.id_registrazione
       LEFT JOIN t_serie lser ON lser.id_serie = lts.id_serie
       LEFT JOIN t_quartieri lq ON lq.id_quartiere = lts.id_quartiere
       LEFT JOIN t_pivieri lpi ON lpi.id_piviere = lts.id_piviere
       LEFT JOIN t_popoli lpo ON lpo.id_popolo = lts.id_popolo`;

const COLONNE = `s.id, s.id_fuoco, f.Nome_Fuoco as nome_fuoco,
              s.id_registrazione, ${NOME_LUOGO} as nome_luogo, s.tipo, s.campo,
              s.valore_attuale, s.valore_proposto, s.note, s.email, s.stato, s.created_at`;

const APERTI = "'nuova','in_esame'";

/**
 * `c` è una copia di `s` ancora da decidere: stesso oggetto e stessa proposta.
 * BINARY perché la collation ignora maiuscole e accenti; senza un valore
 * proposto due segnalazioni differiscono per le note e non sono copie.
 */
const COPIA_APERTA = `c.id <> s.id AND c.stato IN (${APERTI}) AND c.tipo = s.tipo
         AND c.id_fuoco <=> s.id_fuoco AND c.id_registrazione <=> s.id_registrazione AND c.campo <=> s.campo
         AND BINARY c.valore_proposto = BINARY s.valore_proposto`;

/**
 * Chiave uguale per le copie, diversa per tutte le altre: la stessa regola di
 * COPIA_APERTA, in una forma che si può raggruppare.
 */
const GRUPPO = `IF(s.stato IN (${APERTI}) AND s.valore_proposto IS NOT NULL,
         CONCAT_WS('|', s.tipo, COALESCE(s.id_fuoco, ''), COALESCE(s.id_registrazione, ''), COALESCE(s.campo, ''), SHA2(s.valore_proposto, 256)),
         s.id)`;

const HA_IMMAGINE = (alias: string) =>
  `EXISTS (SELECT 1 FROM segnalazione_immagini i WHERE i.id_segnalazione = ${alias}.id)`;

export interface FiltriSegnalazioni {
  stato?: StatoSegnalazione;
  tipo?: TipoSegnalazione;
  /** Testo cercato in nome del fuoco o del luogo, proposta e note; un numero è anche l'id. */
  q?: string;
}

function condizioni({ stato, tipo, q }: FiltriSegnalazioni): { where: string; params: unknown[] } {
  const parti: string[] = [];
  const params: unknown[] = [];
  if (stato) {
    parti.push("s.stato = ?");
    params.push(stato);
  }
  if (tipo) {
    parti.push("s.tipo = ?");
    params.push(tipo);
  }
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
    const testo = ["f.Nome_Fuoco", NOME_LUOGO, "s.valore_proposto", "s.note", "s.nota_interna"].map((c) => `${c} LIKE ?`);
    const numero = /^\d{1,10}$/.test(q) ? ["s.id = ?", "s.id_fuoco = ?"] : [];
    parti.push(`(${[...testo, ...numero].join(" OR ")})`);
    params.push(...testo.map(() => like), ...numero.map(() => Number(q)));
  }
  return { where: parti.length ? `WHERE ${parti.join(" AND ")}` : "", params };
}

export class SegnalazioneModel {
  static async create(row: SegnalazioneRow): Promise<number> {
    const [result]: any = await pool.query(
      `INSERT INTO segnalazioni
        (id_fuoco, id_registrazione, tipo, campo, valore_attuale, valore_proposto, note, email, ip_hash)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        row.id_fuoco,
        row.id_registrazione,
        row.tipo,
        row.campo,
        row.valore_attuale,
        row.valore_proposto,
        row.note,
        row.email,
        row.ip_hash,
      ],
    );
    return result.insertId as number;
  }

  static async fuocoExists(id: number): Promise<boolean> {
    const [rows]: any = await pool.query("SELECT 1 FROM fuochi WHERE ID_Fuochi = ? LIMIT 1", [id]);
    return rows.length > 0;
  }

  /** Conteggio per finestra temporale: secondo livello di difesa dopo il rate limit per IP. */
  static async countRecentByIp(ipHash: string, windowMinutes: number): Promise<number> {
    const [rows]: any = await pool.query(
      `SELECT COUNT(*) as total FROM segnalazioni
       WHERE ip_hash = ? AND created_at > (NOW() - INTERVAL ? MINUTE)`,
      [ipHash, windowMinutes],
    );
    return rows[0].total as number;
  }

  /**
   * Salva l'immagine se il totale resta entro `tetto` byte; false se non c'è
   * posto. Due invii insieme possono superarlo di un'immagine: non è un problema.
   */
  static async salvaImmagine(id: number, dati: Buffer, tetto: number): Promise<boolean> {
    const [result]: any = await pool.query(
      `INSERT INTO segnalazione_immagini (id_segnalazione, dati, byte)
       SELECT ?, ?, ? FROM (SELECT COALESCE(SUM(byte), 0) AS usati FROM segnalazione_immagini) t
       WHERE t.usati + ? <= ?`,
      [id, dati, dati.length, dati.length, tetto],
    );
    return result.affectedRows > 0;
  }

  static async findImmagine(id: number): Promise<Buffer | null> {
    const [rows]: any = await pool.query("SELECT dati FROM segnalazione_immagini WHERE id_segnalazione = ?", [id]);
    return rows[0]?.dati ?? null;
  }

  /** Elenco del pannello, le più recenti prima; le copie identiche aperte in una riga sola. */
  static async elenco(filtri: FiltriSegnalazioni, limit: number, offset: number): Promise<SegnalazioneRiga[]> {
    const { where, params } = condizioni(filtri);
    const [rows]: any = await pool.query(
      `SELECT ${COLONNE},
              IF(s.stato IN (${APERTI}), (SELECT COUNT(*) FROM segnalazioni c WHERE ${COPIA_APERTA}), 0) as copie
       FROM segnalazioni s${JOIN_NOMI}
       WHERE s.id IN (SELECT id FROM (
         SELECT MIN(s.id) as id FROM segnalazioni s${JOIN_NOMI} ${where} GROUP BY s.stato, ${GRUPPO}
       ) capofila)
       ORDER BY s.created_at DESC, s.id DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset],
    );
    return rows as SegnalazioneRiga[];
  }

  /** Quante righe dell'elenco per stato: il filtro sullo stato è ignorato, gli altri no. */
  static async conteggi({ tipo, q }: FiltriSegnalazioni): Promise<Record<StatoSegnalazione, number>> {
    const { where, params } = condizioni({ tipo, q });
    const [rows]: any = await pool.query(
      `SELECT s.stato, COUNT(DISTINCT ${GRUPPO}) as n FROM segnalazioni s${JOIN_NOMI} ${where} GROUP BY s.stato`,
      params,
    );
    const conteggi = Object.fromEntries(STATI_SEGNALAZIONE.map((s) => [s, 0])) as Record<StatoSegnalazione, number>;
    for (const r of rows) conteggi[r.stato as StatoSegnalazione] = Number(r.n);
    return conteggi;
  }

  static async findRedazionali(id: number): Promise<Pick<SegnalazioneDettaglio, "nota_interna" | "decisa_at" | "immagine">> {
    const [rows]: any = await pool.query(
      `SELECT s.nota_interna, s.decisa_at, ${HA_IMMAGINE("s")} as immagine FROM segnalazioni s WHERE s.id = ?`,
      [id],
    );
    return { ...rows[0], immagine: Boolean(rows[0].immagine) };
  }

  static async findCopieAperte(id: number): Promise<SegnalazioneDettaglio["copie"]> {
    const [rows]: any = await pool.query(
      `SELECT c.id, c.note, c.email, c.created_at, ${HA_IMMAGINE("c")} as immagine
       FROM segnalazioni s JOIN segnalazioni c ON ${COPIA_APERTA}
       WHERE s.id = ? ORDER BY c.created_at, c.id`,
      [id],
    );
    return rows.map((r: any) => ({ ...r, immagine: Boolean(r.immagine) }));
  }

  static async findDecisioni(id: number): Promise<DecisioneSegnalazione[]> {
    const [rows]: any = await pool.query(
      `SELECT m.id, m.valore_dopo as stato, m.origine, r.nome as redattore, m.created_at
       FROM modifiche m LEFT JOIN redattori r ON r.id = m.id_redattore
       WHERE m.entita = 'segnalazione' AND m.chiave = ? AND m.campo = 'stato'
       ORDER BY m.created_at DESC, m.id DESC`,
      [String(id)],
    );
    return rows;
  }

  /**
   * Cancella email e hash dell'IP delle segnalazioni decise da più di `mesi`
   * mesi. `updated_at` resta com'era: non è una modifica della redazione.
   */
  static async cancellaDatiPersonali(mesi: number): Promise<void> {
    await pool.query(
      `UPDATE segnalazioni SET email = NULL, ip_hash = NULL, updated_at = updated_at
       WHERE stato IN ('accettata','respinta') AND (email IS NOT NULL OR ip_hash IS NOT NULL)
         AND COALESCE(decisa_at, updated_at) < NOW() - INTERVAL ? MONTH`,
      [mesi],
    );
  }

  static async findById(id: number): Promise<Segnalazione | null> {
    const [rows]: any = await pool.query(
      `SELECT ${COLONNE}
       FROM segnalazioni s${JOIN_NOMI}
       WHERE s.id = ?`,
      [id],
    );
    return (rows[0] as Segnalazione) ?? null;
  }

  /**
   * Luogo della mappa con la posizione attuale; null se il luogo non esiste.
   * Senza la tabella luoghi_geo (migrazioni 006–007 non applicate) il luogo
   * risulta non localizzato invece di far fallire la segnalazione.
   */
  static async findLuogoRiepilogo(idRegistrazione: number): Promise<LuogoRiepilogo | null> {
    const select = (conGeo: boolean) => `
      SELECT tser.nome_serie as serie, tq.nome_quartiere as quartiere,
             tpi.nome_piviere as piviere, tp.nome_popolo as popolo,
             ${conGeo ? "lg.lat, lg.lng, lg.certezza, lg.nome_moderno" : "NULL as lat, NULL as lng, NULL as certezza, NULL as nome_moderno"}
      FROM t_struttura_catastale ts
      ${conGeo ? "LEFT JOIN luoghi_geo lg ON lg.id_registrazione = ts.id_registrazione" : ""}
      LEFT JOIN t_serie tser ON ts.id_serie = tser.id_serie
      LEFT JOIN t_quartieri tq ON ts.id_quartiere = tq.id_quartiere
      LEFT JOIN t_pivieri tpi ON ts.id_piviere = tpi.id_piviere
      LEFT JOIN t_popoli tp ON ts.id_popolo = tp.id_popolo
      WHERE ts.id_registrazione = ?
      LIMIT 1`;

    let rows: any;
    try {
      [rows] = await pool.query(select(true), [idRegistrazione]);
    } catch (err) {
      if ((err as { code?: string })?.code !== "ER_NO_SUCH_TABLE") throw err;
      [rows] = await pool.query(select(false), [idRegistrazione]);
    }
    const r = rows[0];
    if (!r) return null;
    return {
      serie: r.serie ?? null,
      quartiere: r.quartiere ?? null,
      piviere: r.piviere ?? null,
      popolo: r.popolo ?? null,
      lat: r.lat === null || r.lat === undefined ? null : Number(r.lat),
      lng: r.lng === null || r.lng === undefined ? null : Number(r.lng),
      certezza: r.certezza ?? null,
      nome_moderno: r.nome_moderno ?? null,
    };
  }

  /** Esegue `work` in una transazione; rollback automatico se lancia. */
  static transaction<T>(work: (tx: SegnalazioneTx) => Promise<T>): Promise<T> {
    return inTransazione((db) => work(new SegnalazioneTx(db)));
  }
}

/** Operazioni di moderazione, legate a una connessione in transazione. */
export class SegnalazioneTx {
  constructor(private readonly db: PoolConnection) {}

  /** FOR UPDATE: due moderatori sulla stessa segnalazione non si sovrascrivono a metà. */
  async findByIdForUpdate(id: number): Promise<Segnalazione | null> {
    const [rows]: any = await this.db.query(
      `SELECT id, id_fuoco, id_registrazione, tipo, campo, valore_attuale, valore_proposto, note, email, stato, created_at
       FROM segnalazioni WHERE id = ? FOR UPDATE`,
      [id],
    );
    return (rows[0] as Segnalazione) ?? null;
  }

  /** `decisa_at` vale solo per le segnalazioni decise: riaprirne una la azzera. */
  async updateStato(id: number, stato: StatoSegnalazione): Promise<void> {
    await this.db.query(
      `UPDATE segnalazioni SET stato = ?, decisa_at = ${isDaModerare(stato) ? "NULL" : "CURRENT_TIMESTAMP"} WHERE id = ?`,
      [stato, id],
    );
  }

  async deleteImmagine(id: number): Promise<void> {
    await this.db.query("DELETE FROM segnalazione_immagini WHERE id_segnalazione = ?", [id]);
  }

  async updateNota(id: number, nota: string | null): Promise<void> {
    await this.db.query("UPDATE segnalazioni SET nota_interna = ? WHERE id = ?", [nota, id]);
  }

  /** Aggiunge una riga alla nota, senza perdere quella già scritta. */
  async aggiungiNota(id: number, riga: string): Promise<void> {
    await this.db.query("UPDATE segnalazioni SET nota_interna = CONCAT_WS('\\n', nota_interna, ?) WHERE id = ?", [riga, id]);
  }

  async findCopieAperteForUpdate(id: number): Promise<{ id: number; stato: StatoSegnalazione }[]> {
    const [rows]: any = await this.db.query(
      `SELECT c.id, c.stato FROM segnalazioni s JOIN segnalazioni c ON ${COPIA_APERTA}
       WHERE s.id = ? ORDER BY c.id FOR UPDATE`,
      [id],
    );
    return rows;
  }

  async registra(modifica: Modifica): Promise<void> {
    await ModificheModel.registra(this.db, modifica);
  }

  /**
   * Pubblica la segnatura proposta sulla scheda del fuoco. Upsert: una nuova
   * segnalazione accettata sullo stesso fuoco corregge la precedente.
   */
  async upsertSegnatura(idFuoco: number, segnatura: string, idSegnalazione: number): Promise<void> {
    await this.db.query(
      `INSERT INTO fuoco_segnature (id_fuoco, segnatura, id_segnalazione)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE segnatura = VALUES(segnatura), id_segnalazione = VALUES(id_segnalazione)`,
      [idFuoco, segnatura, idSegnalazione],
    );
  }

  /**
   * Ultima segnatura ancora accettata sullo stesso fuoco, esclusa quella che
   * si sta revocando: è il dato da ripristinare al posto di quella ritirata.
   */
  async findUltimaSegnaturaAccettata(
    idFuoco: number,
    esclusa: number,
  ): Promise<{ id: number; valore_proposto: string } | null> {
    const [rows]: any = await this.db.query(
      `SELECT id, valore_proposto FROM segnalazioni
       WHERE id_fuoco = ? AND tipo = 'segnatura' AND stato = 'accettata' AND id <> ?
         AND valore_proposto IS NOT NULL AND valore_proposto <> ''
       ORDER BY COALESCE(decisa_at, updated_at) DESC, created_at DESC, id DESC
       LIMIT 1 FOR UPDATE`,
      [idFuoco, esclusa],
    );
    return rows[0] ?? null;
  }

  /** Sostituisce la segnatura solo se è ancora quella pubblicata da `daSegnalazione`. */
  async replaceSegnatura(
    idFuoco: number,
    daSegnalazione: number,
    segnatura: string,
    idSegnalazione: number,
  ): Promise<void> {
    await this.db.query(
      `UPDATE fuoco_segnature SET segnatura = ?, id_segnalazione = ?
       WHERE id_fuoco = ? AND id_segnalazione = ?`,
      [segnatura, idSegnalazione, idFuoco, daSegnalazione],
    );
  }

  /** Ritira la segnatura solo se è ancora quella pubblicata da `idSegnalazione`. */
  async deleteSegnatura(idFuoco: number, idSegnalazione: number): Promise<void> {
    await this.db.query("DELETE FROM fuoco_segnature WHERE id_fuoco = ? AND id_segnalazione = ?", [
      idFuoco,
      idSegnalazione,
    ]);
  }
}
