import { formatCsvRow } from "./csv.js";

/**
 * Luoghi del catasto per la mappa: una riga per `id_registrazione`, cioè per
 * combinazione completa serie/quartiere/piviere/popolo. I nomi restano quelli
 * del dump, senza unire le voci omonime che differiscono per numero romano
 * (come fanno invece i filtri della ricerca): sulla mappa sono luoghi distinti.
 */

export const COLONNE_LUOGHI = [
  "id_registrazione",
  "id_serie",
  "nome_serie",
  "id_quartiere",
  "nome_quartiere",
  "id_piviere",
  "nome_piviere",
  "id_popolo",
  "nome_popolo",
  "old_serie",
  "old_quartiere",
  "old_piviere",
  "old_popolo",
  "fuochi",
  "avvisi",
] as const;

export type RigaLuogo = Partial<Record<Exclude<(typeof COLONNE_LUOGHI)[number], "avvisi">, unknown>>;

/** Serie della città di Firenze: `id_piviere` contiene il gonfalone, `id_popolo` è sempre NULL. */
export const SERIE_FIRENZE = [1, 2, 7] as const;

/**
 * Anomalie note dei dati geografici, gestite dalla mappa senza correggere il
 * dump (vedi docs/backend.md, "Luoghi e anomalie dei dati geografici"):
 *
 * - `quartiere_mancante`: gonfalone di Firenze senza quartiere (serie 1,
 *   Santo Spirito); la mappa lo colloca tramite il gonfalone.
 * - `luogo_aggregato`: né piviere né popolo (città con un solo record):
 *   tutti i fuochi cadono su un unico punto.
 * - `senza_fuochi`: nessun fuoco registrato; la mappa non lo mostra e i codici
 *   originali (`old_*`) sono vuoti.
 */
export type AvvisoLuogo =
  | "quartiere_mancante"
  | "luogo_aggregato"
  | "senza_fuochi";

function presente(valore: unknown): boolean {
  return valore !== null && valore !== undefined && valore !== "";
}

export function avvisiLuogo(riga: RigaLuogo): AvvisoLuogo[] {
  const avvisi: AvvisoLuogo[] = [];
  const serie = Number(riga.id_serie);
  if ((SERIE_FIRENZE as readonly number[]).includes(serie) && !presente(riga.id_quartiere)) {
    avvisi.push("quartiere_mancante");
  }
  if (!presente(riga.id_piviere) && !presente(riga.id_popolo)) avvisi.push("luogo_aggregato");
  if (Number(riga.fuochi) === 0) avvisi.push("senza_fuochi");
  return avvisi;
}

/**
 * Query dei luoghi, ordinati per numero di fuochi decrescente. I codici
 * originali (serie, quartiere, piviere, popolo numerati dentro l'unità
 * superiore) vengono dai fuochi, che hanno tutti gli stessi per ogni luogo:
 * `t_mappa_conversione` è slittata e li sbaglia per 514 luoghi.
 */
export function buildLuoghiQuery(): string {
  return `
    SELECT ts.id_registrazione,
           ts.id_serie, s.nome_serie,
           ts.id_quartiere, q.nome_quartiere,
           ts.id_piviere, pv.nome_piviere,
           ts.id_popolo, po.nome_popolo,
           c.old_serie, c.old_quartiere, c.old_piviere, c.old_popolo,
           COALESCE(c.fuochi, 0) AS fuochi
    FROM t_struttura_catastale ts
    LEFT JOIN t_serie s ON s.id_serie = ts.id_serie
    LEFT JOIN t_quartieri q ON q.id_quartiere = ts.id_quartiere
    LEFT JOIN t_pivieri pv ON pv.id_piviere = ts.id_piviere
    LEFT JOIN t_popoli po ON po.id_popolo = ts.id_popolo
    LEFT JOIN (
      SELECT id_registrazione, COUNT(*) AS fuochi,
             MIN(Serie_Fuoco) AS old_serie, MIN(Quartiere_Fuoco) AS old_quartiere,
             MIN(Gonfalone_Fuoco) AS old_piviere, MIN(Popolo_Fuoco) AS old_popolo
      FROM fuochi GROUP BY id_registrazione
    ) c ON c.id_registrazione = ts.id_registrazione
    ORDER BY fuochi DESC, ts.id_registrazione`;
}

function campo(valore: unknown): string {
  if (valore === null || valore === undefined) return "";
  return String(valore).trim();
}

/**
 * CSV con intestazione; NULL diventa campo vuoto, i nomi restano invariati.
 * L'ultima colonna elenca gli avvisi del luogo separati da punto e virgola.
 */
export function buildLuoghiCsv(righe: RigaLuogo[]): string {
  const lines = [formatCsvRow([...COLONNE_LUOGHI])];
  for (const riga of righe) {
    lines.push(
      formatCsvRow(
        COLONNE_LUOGHI.map((c) => (c === "avvisi" ? avvisiLuogo(riga).join(";") : campo(riga[c]))),
      ),
    );
  }
  return `${lines.join("\n")}\n`;
}
