import pool from "../config/db.js";
import {
  etichettaCampo,
  leggiCampoParente,
  listaDelCampo,
  tipoCorreggibile,
  type CorrezioneInput,
  type FuocoCorreggibile,
  type Grezzo,
  type ModificheElenco,
} from "@catasto/shared";
import { CorrezioneModel } from "../models/correzione.model.js";
import { ModificheModel, type Autore } from "../models/modifiche.model.js";
import { inTransazione } from "../utils/transazione.js";
import { HttpError, ValidationError } from "../utils/validation.js";
import { invalidateCaches } from "./cache-sync.service.js";

const INT_MAX = 2_147_483_647;
const ETA_MAX = 120;

const comeTesto = (v: Grezzo): string | null => (v === null ? null : String(v));

/** Il valore da scrivere, se ha la forma giusta per il campo. */
export function convalida(campo: string, valore: Grezzo): Grezzo {
  const nome = etichettaCampo(campo);
  switch (tipoCorreggibile(campo)) {
    case "testo": {
      const testo = typeof valore === "string" ? valore.trim() : "";
      if (!testo) throw new ValidationError(`${nome}: serve un testo`);
      return testo;
    }
    case "intero": {
      if (valore === null && campo !== "volume" && campo !== "foglio") return null;
      const max = leggiCampoParente(campo) ? ETA_MAX : INT_MAX;
      if (typeof valore !== "number" || !Number.isInteger(valore) || valore < 0 || valore > max) {
        throw new ValidationError(`${nome}: serve un numero intero${max === ETA_MAX ? ` fra 0 e ${ETA_MAX}` : ""}, senza lettere`);
      }
      return valore;
    }
    case "voce":
      if (typeof valore !== "number") throw new ValidationError(`${nome}: scegli una voce dell'elenco`);
      return valore;
    default:
      throw new ValidationError(`${campo}: dato non modificabile`);
  }
}

/** Unica scrittura della redazione sui dati di un fuoco e della sua famiglia. */
export class CorrezioneService {
  static async leggi(idFuoco: number): Promise<FuocoCorreggibile> {
    const [riga, liste, storico] = await Promise.all([
      CorrezioneModel.leggi(pool, idFuoco),
      CorrezioneModel.liste(pool),
      CorrezioneModel.storico(pool, idFuoco),
    ]);
    if (!riga) throw new HttpError(404, `Fuoco ${idFuoco} non trovato`);
    return { id: idFuoco, nome: String(riga.valori.nome ?? ""), ...riga, liste, storico };
  }

  /** Le modifiche fatte ai dati, con le voci a elenco già tradotte in etichette. */
  static async modifiche(q: string | undefined, page: number, limit: number): Promise<ModificheElenco> {
    const { righe, total } = await CorrezioneModel.modifiche(pool, q, limit, (page - 1) * limit);
    const conVoci = righe.some((m) => tipoCorreggibile(m.campo) === "voce");
    const liste = conVoci ? await CorrezioneModel.liste(pool) : {};
    const leggibile = (campo: string, v: Grezzo): string | null =>
      comeTesto(tipoCorreggibile(campo) === "voce" ? (liste[listaDelCampo(campo)]?.find((x) => x.id === v)?.label ?? v) : v);
    return {
      data: righe.map((m) => ({
        ...m,
        nome_fuoco: m.nome_fuoco ?? "",
        prima: leggibile(m.campo, m.prima),
        dopo: leggibile(m.campo, m.dopo),
      })),
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  /** Tutte le modifiche o nessuna, ognuna nel registro con il suo autore. */
  static async applica(
    idFuoco: number,
    { modifiche, motivo, id_segnalazione = null }: CorrezioneInput,
    autore: Autore,
  ): Promise<void> {
    const nuove = modifiche.map((m) => ({ ...m, dopo: convalida(m.campo, m.dopo) }));
    if (new Set(nuove.map((m) => m.campo)).size !== nuove.length) {
      throw new ValidationError("Lo stesso dato compare due volte");
    }

    await inTransazione(async (db) => {
      const riga = await CorrezioneModel.leggi(db, idFuoco, true);
      if (!riga) throw new HttpError(404, `Fuoco ${idFuoco} non trovato`);
      if (id_segnalazione !== null && !(await CorrezioneModel.segnalazioneDelFuoco(db, id_segnalazione, idFuoco))) {
        throw new ValidationError(`La segnalazione ${id_segnalazione} non riguarda questo fuoco`);
      }

      for (const { campo, prima, dopo } of nuove) {
        if (!Object.hasOwn(riga.valori, campo)) throw new ValidationError(`${etichettaCampo(campo)}: non esiste in questo fuoco`);
        // In Node e non in SQL: la collation ignora maiuscole e accenti e nasconderebbe un conflitto.
        if (riga.valori[campo] !== prima) {
          throw new HttpError(409, `${etichettaCampo(campo)}: nel frattempo il valore è cambiato. Riapri la scheda prima di correggere.`);
        }
        if (dopo === prima) throw new ValidationError(`${etichettaCampo(campo)}: il valore è già questo`);
        if (tipoCorreggibile(campo) === "voce" && !(await CorrezioneModel.voceEsiste(db, campo, dopo as number))) {
          throw new ValidationError(`${etichettaCampo(campo)}: scegli una voce dell'elenco`);
        }
        await CorrezioneModel.scrivi(db, idFuoco, campo, dopo);
        await ModificheModel.registra(db, {
          ...CorrezioneModel.registro(idFuoco, campo),
          etichetta: comeTesto(riga.valori.nome),
          prima: comeTesto(prima),
          dopo: comeTesto(dopo),
          motivo,
          idSegnalazione: id_segnalazione,
          autore,
        });
      }
    });

    // Il dato è già salvato: al peggio le statistiche restano vecchie fino al TTL.
    await invalidateCaches().catch((err) => console.error("❌ Cache non svuotate dopo la correzione:", err));
  }
}
