import type { Confronto, Statistiche } from "@catasto/shared";
import pool from "../config/db.js";

export interface Conteggio {
  evento: string;
  valore: string;
  n: number;
}

/** Estremi in AAAA-MM-GG, compresi; `prima` è l'inizio del periodo precedente. */
export interface Intervallo {
  prima: string;
  dal: string;
  al: string;
}

const confronto = (r: any, nome: string): Confronto => ({
  attuale: Number(r[`${nome}_ora`] ?? 0),
  precedente: Number(r[`${nome}_prima`] ?? 0),
});

export class StatisticheModel {
  static async somma(giorno: string, conteggi: Conteggio[]): Promise<void> {
    if (conteggi.length === 0) return;
    // Sempre nello stesso ordine: due invii insieme non si bloccano a vicenda.
    const righe = [...conteggi].sort((a, b) => (`${a.evento} ${a.valore}` < `${b.evento} ${b.valore}` ? -1 : 1));
    await pool.query(
      `INSERT INTO statistiche_giorno (giorno, evento, valore, totale) VALUES ${righe.map(() => "(?, ?, ?, ?)").join(", ")}
       ON DUPLICATE KEY UPDATE totale = totale + VALUES(totale)`,
      righe.flatMap((r) => [giorno, r.evento, r.valore, r.n]),
    );
  }

  /** Il dominio è già fra quelli contati oggi, oppure c'è ancora posto. */
  static async provenienzaContabile(giorno: string, dominio: string, max: number): Promise<boolean> {
    const [[r]]: any = await pool.query(
      "SELECT COUNT(*) AS n, COALESCE(SUM(valore = ?), 0) AS presente FROM statistiche_giorno WHERE giorno = ? AND evento = 'provenienza'",
      [dominio, giorno],
    );
    return Number(r.presente) > 0 || Number(r.n) < max;
  }

  /** La chiave casuale del giorno, creata dal primo visitatore. */
  static async sale(giorno: string, proposta: string): Promise<string> {
    await pool.query("INSERT IGNORE INTO visitatori_sale (giorno, sale) VALUES (?, ?)", [giorno, proposta]);
    const [[r]]: any = await pool.query("SELECT sale FROM visitatori_sale WHERE giorno = ?", [giorno]);
    return r.sale;
  }

  /** true se in questo giorno l'hash non si era ancora visto. */
  static async nuovoVisitatore(giorno: string, hash: string): Promise<boolean> {
    const [r]: any = await pool.query("INSERT IGNORE INTO visitatori_giorno (giorno, hash) VALUES (?, ?)", [giorno, hash]);
    return r.affectedRows > 0;
  }

  /** Dei giorni passati resta solo il totale. */
  static async dimenticaVisitatori(oggi: string): Promise<void> {
    await pool.query("DELETE FROM visitatori_giorno WHERE giorno < ?", [oggi]);
    await pool.query("DELETE FROM visitatori_sale WHERE giorno < ?", [oggi]);
  }

  static async sito({ prima, dal, al }: Intervallo): Promise<Pick<Statistiche["sito"], "raccolta_dal" | "serie" | "totali">> {
    const [[[inizio]], [serie], [totali]]: any = await Promise.all([
      pool.query("SELECT DATE_FORMAT(MIN(giorno), '%Y-%m-%d') AS dal FROM statistiche_giorno"),
      pool.query(
        `SELECT DATE_FORMAT(giorno, '%Y-%m-%d') AS giorno,
                SUM(IF(evento = 'visita', totale, 0)) AS visite, SUM(IF(evento = 'visitatore', totale, 0)) AS visitatori
         FROM statistiche_giorno WHERE giorno BETWEEN ? AND ? AND evento IN ('visita', 'visitatore')
         GROUP BY giorno ORDER BY giorno`,
        [dal, al],
      ),
      pool.query(
        `SELECT evento, valore, SUM(IF(giorno >= ?, totale, 0)) AS attuale, SUM(IF(giorno < ?, totale, 0)) AS precedente
         FROM statistiche_giorno WHERE giorno BETWEEN ? AND ?
         GROUP BY evento, valore ORDER BY attuale DESC, precedente DESC, valore`,
        [dal, dal, prima, al],
      ),
    ]);
    return {
      raccolta_dal: inizio.dal,
      serie: serie.map((r: any) => ({ giorno: r.giorno, visite: Number(r.visite), visitatori: Number(r.visitatori) })),
      totali: totali.map((r: any) => ({ ...r, attuale: Number(r.attuale), precedente: Number(r.precedente) })),
    };
  }

  /** Qui i giorni sono quelli del database, non del fuso di Roma: intorno a mezzanotte può esserci uno scarto. */
  static async redazione({ prima, dal }: Intervallo): Promise<Omit<Statistiche["redazione"], "per_redattore">> {
    const [[[attesa]], [[ricevute]], [[decise]], [[correzioni]], [ore]]: any = await Promise.all([
      pool.query("SELECT COUNT(*) AS n, MIN(created_at) AS dal FROM segnalazioni WHERE stato IN ('nuova', 'in_esame')"),
      pool.query("SELECT SUM(created_at >= ?) AS ricevute_ora, SUM(created_at < ?) AS ricevute_prima FROM segnalazioni WHERE created_at >= ?", [dal, dal, prima]),
      pool.query(
        `SELECT SUM(stato = 'accettata' AND decisa_at >= ?) AS accettate_ora, SUM(stato = 'accettata' AND decisa_at < ?) AS accettate_prima,
                SUM(stato = 'respinta' AND decisa_at >= ?) AS respinte_ora, SUM(stato = 'respinta' AND decisa_at < ?) AS respinte_prima
         FROM segnalazioni WHERE stato IN ('accettata', 'respinta') AND decisa_at >= ?`,
        [dal, dal, dal, dal, prima],
      ),
      pool.query(
        `SELECT SUM(created_at >= ?) AS correzioni_ora, SUM(created_at < ?) AS correzioni_prima
         FROM modifiche WHERE entita IN ('fuoco', 'parente') AND origine = 'pannello' AND created_at >= ?`,
        [dal, dal, prima],
      ),
      pool.query(
        `SELECT TIMESTAMPDIFF(MINUTE, created_at, decisa_at) / 60 AS ore FROM segnalazioni
         WHERE stato IN ('accettata', 'respinta') AND decisa_at >= ? ORDER BY ore`,
        [dal],
      ),
    ]);
    const valori: number[] = ore.map((r: any) => Number(r.ore));
    const meta = valori.length / 2;
    return {
      in_attesa: Number(attesa.n),
      piu_vecchia: attesa.dal,
      ricevute: confronto(ricevute, "ricevute"),
      accettate: confronto(decise, "accettate"),
      respinte: confronto(decise, "respinte"),
      correzioni: confronto(correzioni, "correzioni"),
      ore_mediane: valori.length ? (valori[Math.ceil(meta) - 1] + valori[Math.floor(meta)]) / 2 : null,
    };
  }

  static async perRedattore(dal: string): Promise<{ nome: string; decisioni: number; correzioni: number }[]> {
    const [rows]: any = await pool.query(
      `SELECT r.nome, SUM(m.entita = 'segnalazione') AS decisioni, SUM(m.entita IN ('fuoco', 'parente')) AS correzioni
       FROM modifiche m JOIN redattori r ON r.id = m.id_redattore
       WHERE m.created_at >= ? AND m.entita IN ('segnalazione', 'fuoco', 'parente')
       GROUP BY r.id, r.nome ORDER BY r.nome`,
      [dal],
    );
    return rows.map((r: any) => ({ nome: r.nome, decisioni: Number(r.decisioni), correzioni: Number(r.correzioni) }));
  }

  static async qualita(): Promise<Record<string, number>> {
    const [[[fuochi]], [[luoghi]], [[membri]]]: any = await Promise.all([
      pool.query(
        `SELECT COUNT(*) AS fuochi, SUM(Mestiere_Fuoco IS NULL OR Mestiere_Fuoco = 0) AS senza_mestiere,
                (SELECT COUNT(*) FROM fuoco_segnature) AS con_portata,
                (SELECT COUNT(DISTINCT ID_FUOCO) FROM parenti) AS con_membri
         FROM fuochi`,
      ),
      pool.query(
        `SELECT COUNT(*) AS luoghi, SUM(lg.lat IS NULL) AS senza_posizione,
                SUM(lg.lat IS NOT NULL AND lg.certezza <> 'sicura') AS posizione_incerta, SUM(COALESCE(lg.revisionato, 0) = 0) AS da_rivedere
         FROM t_struttura_catastale ts LEFT JOIN luoghi_geo lg ON lg.id_registrazione = ts.id_registrazione`,
      ),
      pool.query("SELECT COUNT(*) AS membri, SUM(Eta IS NULL) AS senza_eta FROM parenti"),
    ]);
    return Object.fromEntries(Object.entries({ ...fuochi, ...luoghi, ...membri }).map(([k, v]) => [k, Number(v ?? 0)]));
  }
}
