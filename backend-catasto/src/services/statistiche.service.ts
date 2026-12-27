import { createHash, randomBytes } from "node:crypto";
import {
  ALTRO,
  DIRETTO,
  EVENTI_MAX,
  PROVENIENZE_MAX,
  eventoAmmesso,
  type IndicatoreDati,
  type Periodo,
  type Statistiche,
} from "@catasto/shared";
import pool from "../config/db.js";
import { StatisticheModel, type Conteggio } from "../models/statistiche.model.js";
import { LOOKUP_TABLES, loadMappe } from "../models/traduzioni.model.js";
import { buildExportCsv } from "../utils/traduzioni-csv.js";

/** I robot che si dichiarano. Gli altri si vedono solo come numeri fuori misura. */
const ROBOT = /bot\b|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget|python/i;

/** Tratta dati personali: la nota in Informazioni (InfoPage.messages.ts) la descrive e va tenuta allineata. */
export const visitatoriStimati = (env: NodeJS.ProcessEnv = process.env): boolean => env.VISITATORI_STIMATI === "true";

/** AAAA-MM-GG a Roma, qualunque sia il fuso del server. */
export const giornoRoma = (quando = new Date()): string =>
  new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Rome" }).format(quando);

const menoGiorni = (giorno: string, n: number): string => {
  const d = new Date(`${giorno}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
};

/** Somma gli eventi uguali e scarta in silenzio quelli fuori elenco. */
export function contaEventi(corpo: unknown): Conteggio[] {
  if (!Array.isArray(corpo)) return [];
  const somme = new Map<string, Conteggio>();
  for (const voce of corpo.slice(0, EVENTI_MAX)) {
    const { evento, valore = "" } = (voce ?? {}) as { evento?: unknown; valore?: unknown };
    if (!eventoAmmesso(evento, valore)) continue;
    const chiave = `${evento} ${valore}`;
    const c = somme.get(chiave);
    if (c) c.n += 1;
    else somme.set(chiave, { evento, valore: valore as string, n: 1 });
  }
  return [...somme.values()];
}

export class StatisticheService {
  static async registra(corpo: unknown, ip: string | undefined, browser = ""): Promise<void> {
    // Le anteprime di Vercel usano il database dei siti: le loro visite non contano.
    if (ROBOT.test(browser) || process.env.VERCEL_ENV === "preview") return;
    const conteggi = contaEventi(corpo);
    if (conteggi.length === 0) return;
    const giorno = giornoRoma();

    for (const c of conteggi) {
      if (c.evento !== "provenienza" || c.valore === DIRETTO) continue;
      if (!(await StatisticheModel.provenienzaContabile(giorno, c.valore, PROVENIENZE_MAX))) c.valore = ALTRO;
    }
    if (visitatoriStimati() && ip && conteggi.some((c) => c.evento === "visita") && (await this.primaVoltaOggi(giorno, ip, browser))) {
      conteggi.push({ evento: "visitatore", valore: "", n: 1 });
    }
    await StatisticheModel.somma(giorno, conteggi);
  }

  private static async primaVoltaOggi(giorno: string, ip: string, browser: string): Promise<boolean> {
    const proposta = randomBytes(32).toString("hex");
    const sale = await StatisticheModel.sale(giorno, proposta);
    // La chiave l'ha creata questa richiesta: è la prima del giorno.
    if (sale === proposta) await StatisticheModel.dimenticaVisitatori(giorno);
    const hash = createHash("sha256").update(`${sale}\n${ip}\n${browser}`).digest("hex");
    return StatisticheModel.nuovoVisitatore(giorno, hash);
  }

  static async leggi(giorni: Periodo, perRedattore: boolean): Promise<Statistiche> {
    const al = giornoRoma();
    const dal = menoGiorni(al, giorni - 1);
    const intervallo = { prima: menoGiorni(dal, giorni), dal, al };
    // Se ieri non è seguito da altre visite, gli hash di ieri si cancellano qui.
    await StatisticheModel.dimenticaVisitatori(al).catch((error: Error) =>
      console.warn("⚠️  Pulizia dei visitatori fallita:", error.message),
    );
    const [sito, redazione, redattori] = await Promise.all([
      StatisticheModel.sito(intervallo),
      StatisticheModel.redazione(intervallo),
      perRedattore ? StatisticheModel.perRedattore(dal) : undefined,
    ]);
    return {
      giorni,
      dal,
      al,
      sito: { ...sito, visitatori_attivi: visitatoriStimati() },
      redazione: { ...redazione, per_redattore: redattori },
    };
  }

  static async qualita(): Promise<IndicatoreDati[]> {
    const [q, valori, mappe] = await Promise.all([
      StatisticheModel.qualita(),
      Promise.all(
        LOOKUP_TABLES.map(async ({ tabella, colonna }) => {
          // Identificatori da whitelist (LOOKUP_TABLES), nessun input utente.
          const [rows]: any = await pool.query(`SELECT DISTINCT \`${colonna}\` AS valore FROM \`${tabella}\``);
          return { tabella, valori: rows.map((r: any) => r.valore) as unknown[] };
        }),
      ),
      loadMappe("en"),
    ]);
    // Lo stesso elenco di db:export-traduzioni, tolta l'intestazione.
    const etichette = (tutte: boolean) => buildExportCsv(valori, mappe, "en", tutte).trimEnd().split("\n").length - 1;
    return [
      { chiave: "portata", nome: "Fuochi senza la segnatura della portata", n: q.fuochi - q.con_portata, totale: q.fuochi },
      { chiave: "mestiere", nome: "Fuochi senza mestiere", n: q.senza_mestiere, totale: q.fuochi },
      { chiave: "membri", nome: "Fuochi senza membri registrati", n: q.fuochi - q.con_membri, totale: q.fuochi },
      { chiave: "eta", nome: "Membri senza età", n: q.senza_eta, totale: q.membri },
      { chiave: "posizione", nome: "Luoghi non localizzati", n: q.senza_posizione, totale: q.luoghi },
      { chiave: "incerta", nome: "Luoghi con posizione incerta", n: q.posizione_incerta, totale: q.luoghi },
      { chiave: "revisione", nome: "Luoghi non ancora rivisti dalla redazione", n: q.da_rivedere, totale: q.luoghi },
      { chiave: "inglese", nome: "Etichette senza inglese", n: etichette(false), totale: etichette(true) },
    ];
  }
}
