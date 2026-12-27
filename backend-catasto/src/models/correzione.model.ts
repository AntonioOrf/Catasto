import type { Pool, PoolConnection } from "mysql2/promise";
import {
  campoParente,
  CAMPI_CORREGGIBILI,
  DATI_PARENTE,
  leggiCampoParente,
  listaDelCampo,
  tipoCorreggibile,
  type CampoCorreggibile,
  type DatoParente,
  type Grezzo,
  type ModificaDato,
  type VoceLista,
} from "@catasto/shared";

type Db = Pool | PoolConnection;

/** Colonne scrivibili: i nomi vengono solo da qui, mai dal client. */
const COLONNE_FUOCO: Record<CampoCorreggibile, string> = {
  nome: "Nome_Fuoco",
  volume: "Volume_Fuoco",
  foglio: "Foglio_Fuoco",
  fortune: "Fortune_Fuoco",
  credito: "Credito_Fuoco",
  credito_m: "CreditoM_Fuoco",
  deduzioni: "Deduzioni_Fuoco",
  imponibile: "Imponibile_Fuoco",
  mestiere: "Mestiere_Fuoco",
  rapporto: "RapportoMestiere_Fuoco",
  bestiame: "Bestiame_Fuoco",
  immigrazione: "Immigrazione_Fuoco",
  casa: "Casa_Fuoco",
  particolarita_fuoco: "Particolarita_Fuoco",
};

const COLONNE_PARENTE: Record<DatoParente, string> = {
  parentela: "Parentela",
  sesso: "Sesso",
  eta: "Eta",
  stato_civile: "StatoCivile",
  particolarita: "Particolarita",
};

/** Lista di voci (`listaDelCampo`) → tabella di lookup. */
const LISTE: Record<string, string> = {
  mestiere: "SELECT id, Mestiere AS label FROM mestieri",
  rapporto: "SELECT ID_Rapporto AS id, RapportoLavoro AS label FROM rapporto_mestiere",
  bestiame: "SELECT ID_Bestiame AS id, Bestiame AS label FROM bestiame",
  immigrazione: "SELECT Id AS id, Immigrazione AS label FROM immigrazione",
  casa: "SELECT Id_casa AS id, Casa AS label FROM casa",
  particolarita_fuoco: "SELECT Id AS id, Particolarita AS label FROM particolarita_fuoco",
  "parente.parentela": "SELECT ID_Parentela AS id, Parentela AS label FROM rapporti_parentela",
  "parente.sesso": "SELECT ID_Sesso_Parenti AS id, Sesso_Parenti AS label FROM sesso_parenti",
  "parente.stato_civile": "SELECT ID_StatoCivile AS id, StatoCivle AS label FROM statocivile_parenti",
  "parente.particolarita": "SELECT ID_ParticolaritaParenti AS id, ParticolaritaParenti AS label FROM particolarita_parenti",
};

/** Nel registro il fuoco è `42`, il suo terzo membro `42/3`. */
const chiaveRegistro = (idFuoco: number, campo: string) => {
  const parente = leggiCampoParente(campo);
  return parente
    ? { entita: "parente" as const, chiave: `${idFuoco}/${parente.n}`, campo: parente.dato }
    : { entita: "fuoco" as const, chiave: String(idFuoco), campo };
};

/** Con colonne DECIMAL o di testo un numero arriva come stringa: qui torna numero. */
const comeGrezzo = (campo: string, valore: unknown): Grezzo => {
  if (valore === null || valore === undefined) return null;
  if (tipoCorreggibile(campo) === "testo") return String(valore);
  const n = Number(valore);
  return Number.isNaN(n) ? String(valore) : n;
};

/** `chiave` è un testo: il fuoco è la parte prima della barra. */
const DA_MODIFICHE = `FROM modifiche m
       LEFT JOIN redattori r ON r.id = m.id_redattore
       LEFT JOIN fuochi f ON f.ID_Fuochi = CAST(SUBSTRING_INDEX(m.chiave, '/', 1) AS UNSIGNED)`;
const SELECT_MODIFICHE = `SELECT m.id, m.entita, m.chiave, m.etichetta, m.campo, m.valore_prima, m.valore_dopo, m.motivo,
              m.id_segnalazione, m.created_at, r.nome AS redattore, f.Nome_Fuoco AS nome_fuoco
       ${DA_MODIFICHE}`;

const modificaDaRiga = (r: any): ModificaDato => {
  const campo = r.entita === "parente" ? campoParente(Number(r.chiave.split("/")[1]), r.campo) : r.campo;
  return {
    id: r.id,
    campo,
    prima: comeGrezzo(campo, r.valore_prima),
    dopo: comeGrezzo(campo, r.valore_dopo),
    motivo: r.motivo,
    redattore: r.redattore,
    id_segnalazione: r.id_segnalazione,
    created_at: r.created_at,
  };
};

export class CorrezioneModel {
  /** Con `blocca` le righe restano ferme fino alla fine della transazione. */
  static async leggi(
    db: Db,
    idFuoco: number,
    blocca = false,
  ): Promise<{ valori: Record<string, Grezzo>; membri: number[] } | null> {
    const lock = blocca ? " FOR UPDATE" : "";
    const [fuochi]: any = await db.query(
      `SELECT ${Object.values(COLONNE_FUOCO).join(", ")} FROM fuochi WHERE ID_Fuochi = ?${lock}`,
      [idFuoco],
    );
    if (!fuochi[0]) return null;
    const [parenti]: any = await db.query(
      `SELECT N_Parenti AS n, ${Object.values(COLONNE_PARENTE).join(", ")} FROM parenti WHERE ID_FUOCO = ? ORDER BY N_Parenti${lock}`,
      [idFuoco],
    );

    const valori: Record<string, Grezzo> = {};
    for (const campo of Object.keys(CAMPI_CORREGGIBILI) as CampoCorreggibile[]) {
      valori[campo] = comeGrezzo(campo, fuochi[0][COLONNE_FUOCO[campo]]);
    }
    for (const p of parenti) {
      for (const dato of DATI_PARENTE) {
        const campo = campoParente(p.n, dato);
        valori[campo] = comeGrezzo(campo, p[COLONNE_PARENTE[dato]]);
      }
    }
    return { valori, membri: parenti.map((p: any) => Number(p.n)) };
  }

  static async liste(db: Db): Promise<Record<string, VoceLista[]>> {
    const voci = await Promise.all(
      Object.entries(LISTE).map(async ([nome, sql]) => {
        const [righe]: any = await db.query(`${sql} ORDER BY label, id`);
        return [nome, righe as VoceLista[]] as const;
      }),
    );
    return Object.fromEntries(voci);
  }

  static async voceEsiste(db: Db, campo: string, id: number): Promise<boolean> {
    const [righe]: any = await db.query(`SELECT 1 FROM (${LISTE[listaDelCampo(campo)]}) v WHERE v.id = ? LIMIT 1`, [id]);
    return righe.length > 0;
  }

  static async scrivi(db: Db, idFuoco: number, campo: string, valore: Grezzo): Promise<void> {
    const parente = leggiCampoParente(campo);
    if (parente) {
      await db.query(`UPDATE parenti SET ${COLONNE_PARENTE[parente.dato]} = ? WHERE ID_FUOCO = ? AND N_Parenti = ?`, [
        valore,
        idFuoco,
        parente.n,
      ]);
    } else {
      await db.query(`UPDATE fuochi SET ${COLONNE_FUOCO[campo as CampoCorreggibile]} = ? WHERE ID_Fuochi = ?`, [valore, idFuoco]);
    }
  }

  static async segnalazioneDelFuoco(db: Db, idSegnalazione: number, idFuoco: number): Promise<boolean> {
    const [righe]: any = await db.query("SELECT 1 FROM segnalazioni WHERE id = ? AND id_fuoco = ?", [idSegnalazione, idFuoco]);
    return righe.length > 0;
  }

  /** Le modifiche del fuoco e della sua famiglia, le più recenti prima. */
  static async storico(db: Db, idFuoco: number): Promise<ModificaDato[]> {
    const [righe]: any = await db.query(
      `${SELECT_MODIFICHE}
       WHERE (m.entita = 'fuoco' AND m.chiave = ?) OR (m.entita = 'parente' AND m.chiave LIKE ?)
       ORDER BY m.created_at DESC, m.id DESC`,
      [String(idFuoco), `${idFuoco}/%`],
    );
    return righe.map(modificaDaRiga);
  }

  /** Le modifiche di tutti i fuochi, le più recenti prima; `q` cerca per nome, motivo, redattore o numero del fuoco. */
  static async modifiche(
    db: Db,
    q: string | undefined,
    limit: number,
    offset: number,
  ): Promise<{ righe: (ModificaDato & { id_fuoco: number; nome_fuoco: string | null })[]; total: number }> {
    let where = "WHERE m.entita IN ('fuoco', 'parente')";
    const params: string[] = [];
    if (q) {
      const like = `%${q.replace(/[\\%_]/g, "\\$&")}%`;
      where += " AND (f.Nome_Fuoco LIKE ? OR m.etichetta LIKE ? OR m.motivo LIKE ? OR r.nome LIKE ?";
      params.push(like, like, like, like);
      if (/^\d{1,10}$/.test(q)) {
        where += " OR m.chiave = ? OR m.chiave LIKE ?";
        params.push(q, `${q}/%`);
      }
      where += ")";
    }
    const [[righe], [[{ total }]]]: any = await Promise.all([
      db.query(`${SELECT_MODIFICHE} ${where} ORDER BY m.created_at DESC, m.id DESC LIMIT ? OFFSET ?`, [...params, limit, offset]),
      db.query(`SELECT COUNT(*) AS total ${DA_MODIFICHE} ${where}`, params),
    ]);
    return {
      righe: righe.map((r: any) => ({ ...modificaDaRiga(r), id_fuoco: Number(r.chiave.split("/")[0]), nome_fuoco: r.nome_fuoco ?? r.etichetta })),
      total: Number(total),
    };
  }

  static registro = chiaveRegistro;
}
