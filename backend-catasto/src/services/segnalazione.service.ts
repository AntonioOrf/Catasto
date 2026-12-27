import { createHash } from "node:crypto";
import { ipKeyGenerator } from "express-rate-limit";
import { FuocoModel } from "../models/fuoco.model.js";
import type { Autore } from "../models/modifiche.model.js";
import {
  SegnalazioneModel,
  type FiltriSegnalazioni,
  type LuogoRiepilogo,
  type SegnalazioneTx,
} from "../models/segnalazione.model.js";
import { CatastoService } from "./catasto.service.js";
import { HttpError, ValidationError } from "../utils/validation.js";
import {
  isDaModerare,
  leggiCampoParente,
  STATO_SEGNALAZIONE_LABELS,
  volumeCatastoPortata,
  type Segnalazione,
  type SegnalazioneCreata,
  type SegnalazioneDettaglio,
  type SegnalazioneInput,
  type SegnalazioniElenco,
  type StatoSegnalazione,
} from "@catasto/shared";

const CERTEZZA_LABEL: Record<string, string> = {
  sicura: "sicura",
  localita: "località",
  approssimata: "approssimata",
  solo_piviere: "solo piviere",
  non_trovata: "non trovata",
};

/**
 * Posizione del luogo com'è sulla mappa al momento della segnalazione:
 * "43.770100, 11.105200 (approssimata; Lastra a Signa)" o "non localizzato".
 * La scrive il server, non il client: è il dato contro cui la redazione
 * confronta la proposta.
 */
export function descriviPosizione(luogo: LuogoRiepilogo): string {
  const dettagli = [luogo.certezza ? (CERTEZZA_LABEL[luogo.certezza] ?? luogo.certezza) : null, luogo.nome_moderno]
    .filter(Boolean)
    .join("; ");
  if (luogo.lat === null || luogo.lng === null) {
    return dettagli ? `non localizzato (${dettagli})` : "non localizzato";
  }
  return `${luogo.lat.toFixed(6)}, ${luogo.lng.toFixed(6)}${dettagli ? ` (${dettagli})` : ""}`;
}

/** Finestra e soglia del limite applicativo (il rate limit HTTP è la prima barriera). */
const ABUSE_WINDOW_MINUTES = 60;
const ABUSE_MAX_PER_WINDOW = 10;

const MESI_DATI_PERSONALI = 6;

/** Spazio per tutte le immagini in attesa: oltre, la segnalazione arriva senza. */
const TETTO_IMMAGINI = 100 * 1024 * 1024;

interface OpzioniDecisione {
  autore: Autore;
  /** Stato letto da chi decide: se è cambiato, 409 e nessuna scrittura. */
  statoAtteso?: StatoSegnalazione;
  /** Assente = la nota resta com'è. */
  notaInterna?: string | null;
  /** Respinge anche le copie identiche ancora da decidere. */
  chiudiCopie?: boolean;
}

export class SegnalazioneService {
  /**
   * L'IP non viene mai persistito in chiaro: serve solo a correlare invii dello
   * stesso mittente. Senza SEGNALAZIONI_SALT l'hash sarebbe una rainbow table
   * dello spazio IPv4: in produzione allora non si calcola. La segnalazione
   * resta valida, limitata dal solo rate limit HTTP.
   *
   * Di un IPv6 conta la rete (/56, come nel rate limit) e non l'indirizzo: chi
   * ha una rete ne può usare miliardi, e ognuno sembrerebbe un mittente nuovo.
   */
  static hashIp(ip: string | undefined): string | null {
    if (!ip) return null;
    const mittente = ipKeyGenerator(ip);

    const salt = process.env.SEGNALAZIONI_SALT;
    if (!salt) {
      if (process.env.NODE_ENV === "production") {
        console.error("❌ SEGNALAZIONI_SALT non configurato: segnalazione registrata senza hash dell'IP.");
        return null;
      }
      return createHash("sha256").update(`dev:${mittente}`).digest("hex");
    }

    return createHash("sha256").update(`${salt}:${mittente}`).digest("hex");
  }

  /** `id` è null se l'invio è stato scartato dall'honeypot. */
  static async create(
    { immagine, ...input }: Omit<SegnalazioneInput, "immagine"> & { immagine?: Buffer | null },
    ip: string | undefined,
  ): Promise<SegnalazioneCreata> {
    // Honeypot: un campo invisibile all'utente e compilato dai bot. Rispondiamo
    // come se fosse andata a buon fine, senza scrivere nulla.
    if (input.website && input.website.trim() !== "") {
      return { id: null, immagine_scartata: false };
    }

    if (input.id_fuoco !== null) {
      const exists = await SegnalazioneModel.fuocoExists(input.id_fuoco);
      if (!exists) {
        throw new ValidationError(`Il fuoco ${input.id_fuoco} non esiste`);
      }
    }

    const idRegistrazione = input.id_registrazione ?? null;
    let valoreAttuale = input.valore_attuale ?? null;
    if (idRegistrazione !== null) {
      const luogo = await SegnalazioneModel.findLuogoRiepilogo(idRegistrazione);
      if (!luogo) {
        throw new ValidationError(`Il luogo ${idRegistrazione} non esiste`);
      }
      valoreAttuale = descriviPosizione(luogo);
    }

    const ipHash = this.hashIp(ip);
    if (ipHash) {
      const recent = await SegnalazioneModel.countRecentByIp(ipHash, ABUSE_WINDOW_MINUTES);
      if (recent >= ABUSE_MAX_PER_WINDOW) {
        throw new HttpError(429, "Troppe segnalazioni inviate di recente. Riprova più tardi.");
      }
    }

    const id = await SegnalazioneModel.create({
      id_fuoco: input.id_fuoco,
      id_registrazione: idRegistrazione,
      tipo: input.tipo,
      campo: input.campo ?? null,
      valore_attuale: valoreAttuale,
      valore_proposto: input.valore_proposto ?? null,
      note: input.note ?? null,
      email: input.email,
      ip_hash: ipHash,
    });

    const conImmagine = immagine ? await this.salvaImmagine(id, immagine) : false;

    // Non attesa, tranne su Vercel: dopo la risposta la funzione può essere sospesa.
    const pulizia = this.cancellaDatiPersonali();
    if (process.env.VERCEL) await pulizia;

    return { id, immagine_scartata: Boolean(immagine) && !conImmagine };
  }

  /** La segnalazione è già salvata: senza spazio, o per un errore, resta valida senza immagine. */
  private static async salvaImmagine(id: number, dati: Buffer): Promise<boolean> {
    try {
      const salvata = await SegnalazioneModel.salvaImmagine(id, dati, TETTO_IMMAGINI);
      if (!salvata) console.warn(`⚠️  Immagine della segnalazione #${id} non salvata: spazio esaurito.`);
      return salvata;
    } catch (err) {
      console.error(`❌ Immagine della segnalazione #${id} non salvata:`, err);
      return false;
    }
  }

  static async immagine(id: number): Promise<Buffer | null> {
    return SegnalazioneModel.findImmagine(id);
  }

  static async findById(id: number): Promise<Segnalazione> {
    const segnalazione = await SegnalazioneModel.findById(id);
    if (!segnalazione) {
      throw new HttpError(404, `Segnalazione ${id} non trovata`);
    }
    return segnalazione;
  }

  static async elenco(filtri: FiltriSegnalazioni, page: number, limit: number): Promise<SegnalazioniElenco> {
    await this.cancellaDatiPersonali();
    const [data, conteggi] = await Promise.all([
      SegnalazioneModel.elenco(filtri, limit, (page - 1) * limit),
      SegnalazioneModel.conteggi(filtri),
    ]);
    const total = filtri.stato ? conteggi[filtri.stato] : Object.values(conteggi).reduce((a, b) => a + b, 0);
    return { data, conteggi, pagination: { total, page, limit, totalPages: Math.ceil(total / limit) } };
  }

  /** Tutto ciò che serve per decidere, con i valori di adesso e non quelli del giorno della segnalazione. */
  static async dettaglio(id: number): Promise<SegnalazioneDettaglio> {
    const s = await this.findById(id);
    const volume = s.tipo === "segnatura" ? volumeCatastoPortata(s.valore_proposto) : null;
    const famiglia = s.id_fuoco && s.campo && (s.campo === "componenti" || leggiCampoParente(s.campo));
    const [redazionali, copie, decisioni, fuochi, parenti, luogo, codice] = await Promise.all([
      SegnalazioneModel.findRedazionali(id),
      SegnalazioneModel.findCopieAperte(id),
      SegnalazioneModel.findDecisioni(id),
      s.id_fuoco ? CatastoService.getFuochiByIds([s.id_fuoco]) : null,
      famiglia ? CatastoService.getParenti(s.id_fuoco!) : [],
      s.id_registrazione ? SegnalazioneModel.findLuogoRiepilogo(s.id_registrazione) : null,
      volume ? FuocoModel.findCodiciArchivio([volume]) : null,
    ]);
    return {
      ...s,
      ...redazionali,
      copie: isDaModerare(s.stato) ? copie : [],
      decisioni,
      fuoco: fuochi?.[0] ?? null,
      parenti,
      posizione_attuale: luogo ? descriviPosizione(luogo) : null,
      codice_archivio_proposta: (volume && codice?.get(volume)) || null,
    };
  }

  /**
   * Email e hash dell'IP servono finché si può chiedere un chiarimento o
   * fermare un abuso: dopo MESI_DATI_PERSONALI dalla decisione si cancellano.
   * Un errore qui non deve impedire di segnalare né di moderare.
   */
  private static async cancellaDatiPersonali(): Promise<void> {
    await SegnalazioneModel.cancellaDatiPersonali(MESI_DATI_PERSONALI).catch((err) =>
      console.error("❌ Cancellazione dei dati personali scaduti non riuscita:", err),
    );
  }

  /**
   * Cambio di stato con effetto sui dati pubblicati: accettare una segnalazione
   * di tipo `segnatura` pubblica il valore proposto sulla scheda del fuoco,
   * revocarla lo ritira. È l'unico percorso di scrittura su fuoco_segnature.
   * Ogni cambio di stato resta nel registro `modifiche` con il suo autore.
   *
   * Stato e segnatura cambiano nella stessa transazione: un errore a metà non
   * deve lasciare una segnalazione "accettata" senza dato pubblicato, o
   * viceversa.
   */
  static async updateStato(
    id: number,
    stato: StatoSegnalazione,
    { autore, statoAtteso, notaInterna, chiudiCopie = false }: OpzioniDecisione,
  ): Promise<Segnalazione> {
    return SegnalazioneModel.transaction(async (tx) => {
      const segnalazione = await tx.findByIdForUpdate(id);
      if (!segnalazione) {
        throw new HttpError(404, `Segnalazione ${id} non trovata`);
      }

      if (statoAtteso && statoAtteso !== segnalazione.stato) {
        const attuale = STATO_SEGNALAZIONE_LABELS[segnalazione.stato].toLowerCase();
        throw new HttpError(409, `Nel frattempo la segnalazione è passata a «${attuale}». Ricaricala prima di decidere.`);
      }

      if (notaInterna !== undefined) await tx.updateNota(id, notaInterna);

      if (stato !== segnalazione.stato) {
        await this.cambiaStato(tx, segnalazione, stato, autore);
        // Le copie si respingono anche quando questa è accettata: se restassero
        // accettate, ritirare la segnatura farebbe tornare visibile una copia.
        if (chiudiCopie && !isDaModerare(stato)) {
          const motivo = `Copia della segnalazione #${id}`;
          for (const copia of await tx.findCopieAperteForUpdate(id)) {
            await tx.aggiungiNota(copia.id, motivo);
            await this.cambiaStato(tx, { ...segnalazione, ...copia }, "respinta", autore, motivo);
          }
        }
      }

      return { ...segnalazione, stato };
    });
  }

  private static async cambiaStato(
    tx: SegnalazioneTx,
    segnalazione: Segnalazione,
    stato: StatoSegnalazione,
    autore: Autore,
    motivo?: string,
  ): Promise<void> {
    const { id } = segnalazione;
    const idFuoco = segnalazione.tipo === "segnatura" ? segnalazione.id_fuoco : null;

    if (idFuoco && stato === "accettata" && !segnalazione.valore_proposto) {
      throw new ValidationError("Impossibile accettare una segnatura senza valore proposto");
    }

    await tx.updateStato(id, stato);
    // L'immagine serve solo a decidere.
    if (!isDaModerare(stato)) await tx.deleteImmagine(id);
    await tx.registra({
      entita: "segnalazione",
      chiave: id,
      campo: "stato",
      prima: segnalazione.stato,
      dopo: stato,
      motivo,
      idSegnalazione: id,
      autore,
    });

    if (!idFuoco) return;
    if (stato === "accettata" && segnalazione.valore_proposto) {
      await tx.upsertSegnatura(idFuoco, segnalazione.valore_proposto, id);
    } else if (segnalazione.stato === "accettata") {
      // Era pubblicata e non lo è più: il dato cambia solo se è ancora quello
      // di questa segnalazione, non una correzione accettata dopo. Se un'altra
      // segnatura resta accettata torna visibile quella, altrimenti il fuoco
      // resta senza.
      const precedente = await tx.findUltimaSegnaturaAccettata(idFuoco, id);
      if (precedente) {
        await tx.replaceSegnatura(idFuoco, id, precedente.valore_proposto, precedente.id);
      } else {
        await tx.deleteSegnatura(idFuoco, id);
      }
    }
  }
}
