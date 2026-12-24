import { createHash } from "node:crypto";
import { ipKeyGenerator } from "express-rate-limit";
import { SegnalazioneModel, type LuogoRiepilogo } from "../models/segnalazione.model.js";
import { NotificaService } from "./notifica.service.js";
import { HttpError, ValidationError } from "../utils/validation.js";
import { STATO_SEGNALAZIONE_LABELS } from "@catasto/shared";
import type { SegnalazioneInput, Segnalazione, StatoSegnalazione } from "@catasto/shared";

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

export class SegnalazioneService {
  /**
   * L'IP non viene mai persistito in chiaro: serve solo a correlare invii dello
   * stesso mittente. Senza SEGNALAZIONI_SALT l'hash sarebbe una rainbow table
   * dello spazio IPv4, quindi in produzione il salt è obbligatorio.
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
        throw new Error("SEGNALAZIONI_SALT non configurato");
      }
      return createHash("sha256").update(`dev:${mittente}`).digest("hex");
    }

    return createHash("sha256").update(`${salt}:${mittente}`).digest("hex");
  }

  /** Restituisce l'id creato, oppure null se l'invio è stato scartato dall'honeypot. */
  static async create(input: SegnalazioneInput, ip: string | undefined): Promise<number | null> {
    // Honeypot: un campo invisibile all'utente e compilato dai bot. Rispondiamo
    // come se fosse andata a buon fine, senza scrivere nulla.
    if (input.website && input.website.trim() !== "") {
      return null;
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
      email: input.email ?? null,
      ip_hash: ipHash,
    });

    // Avviso email alla redazione per ogni segnalazione. Non atteso: l'utente
    // non deve aspettare (né vedere fallire) un servizio esterno.
    // Fa eccezione Vercel: dopo la risposta la funzione può essere sospesa e
    // l'email andrebbe persa, quindi lì si aspetta (al più il timeout dell'invio).
    const avviso = (async () =>
      NotificaService.invia(id, { ...input, id_registrazione: idRegistrazione, valore_attuale: valoreAttuale }))().catch(
      (err) => console.error(`❌ Avviso della segnalazione #${id} non inviato:`, err),
    );
    if (process.env.VERCEL) await avviso;

    return id;
  }

  static isDaModerare(stato: StatoSegnalazione): boolean {
    return stato === "nuova" || stato === "in_esame";
  }

  static async findById(id: number): Promise<Segnalazione> {
    const segnalazione = await SegnalazioneModel.findById(id);
    if (!segnalazione) {
      throw new HttpError(404, `Segnalazione ${id} non trovata`);
    }
    return segnalazione;
  }

  static async list(
    stato: StatoSegnalazione | undefined,
    page: number,
    limit: number,
  ): Promise<Segnalazione[]> {
    return await SegnalazioneModel.findAll(stato, limit, (page - 1) * limit);
  }

  /**
   * Cambio di stato con effetto sui dati pubblicati: accettare una segnalazione
   * di tipo `segnatura` pubblica il valore proposto sulla scheda del fuoco,
   * revocarla lo ritira. È l'unico percorso di scrittura su fuoco_segnature.
   *
   * Stato e segnatura cambiano nella stessa transazione: un errore a metà non
   * deve lasciare una segnalazione "accettata" senza dato pubblicato, o
   * viceversa.
   */
  static async updateStato(
    id: number,
    stato: StatoSegnalazione,
    { soloSeDaModerare = false } = {},
  ): Promise<Segnalazione> {
    return SegnalazioneModel.transaction(async (tx) => {
      const segnalazione = await tx.findByIdForUpdate(id);
      if (!segnalazione) {
        throw new HttpError(404, `Segnalazione ${id} non trovata`);
      }

      // I link dell'email valgono una volta sola: una segnalazione già decisa
      // si ricambia solo dall'area di moderazione, non con un vecchio link.
      if (soloSeDaModerare && !this.isDaModerare(segnalazione.stato)) {
        throw new HttpError(409, `Segnalazione già ${STATO_SEGNALAZIONE_LABELS[segnalazione.stato].toLowerCase()}`);
      }

      const idFuoco = segnalazione.tipo === "segnatura" ? segnalazione.id_fuoco : null;

      if (idFuoco && stato === "accettata" && !segnalazione.valore_proposto) {
        throw new ValidationError("Impossibile accettare una segnatura senza valore proposto");
      }

      await tx.updateStato(id, stato);

      if (idFuoco) {
        if (stato === "accettata" && segnalazione.valore_proposto) {
          await tx.upsertSegnatura(idFuoco, segnalazione.valore_proposto, id);
        } else if (segnalazione.stato === "accettata") {
          // Era pubblicata e non lo è più: il dato cambia solo se è ancora
          // quello di questa segnalazione, non una correzione accettata dopo.
          // Se un'altra segnatura resta accettata torna visibile quella,
          // altrimenti il fuoco resta senza.
          const precedente = await tx.findUltimaSegnaturaAccettata(idFuoco, id);
          if (precedente) {
            await tx.replaceSegnatura(idFuoco, id, precedente.valore_proposto, precedente.id);
          } else {
            await tx.deleteSegnatura(idFuoco, id);
          }
        }
      }

      return { ...segnalazione, stato };
    });
  }
}
