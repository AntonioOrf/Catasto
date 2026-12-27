import { EVENTI_MAX, type EventoContato, type EventoSito } from "@catasto/shared";
import { API_URL } from "../../api/client";
import { eraCollegato } from "../admin/collegato";

/**
 * Contatori di visita e utilizzo, senza cookie né identificativi: gli eventi
 * restano in memoria e partono insieme quando la pagina passa in secondo piano.
 * Solo dal sito pubblicato (in sviluppo il backend può puntare al database
 * vero) e mai dal browser di un redattore. Eventi e valori ammessi stanno in
 * packages/shared/src/statistiche.ts: mai il testo cercato.
 */
let coda: EventoContato[] = [];
let inAscolto = false;

function invia(): void {
  if (coda.length === 0) return;
  const corpo = JSON.stringify(coda);
  coda = [];
  // Una stringa parte come text/plain: nessun preflight se l'API è su un'altra origine.
  navigator.sendBeacon?.(`${API_URL}/api/visite`, corpo);
}

const seNascosta = () => {
  if (document.visibilityState === "hidden") invia();
};

export function conta(evento: EventoSito, valore?: string): void {
  if (!import.meta.env.PROD || eraCollegato()) return;
  if (!inAscolto) {
    inAscolto = true;
    document.addEventListener("visibilitychange", seNascosta);
    // Safari non sempre segnala `hidden` quando si chiude la pagina.
    window.addEventListener("pagehide", invia);
  }
  coda.push(valore === undefined ? { evento } : { evento, valore });
  if (coda.length >= EVENTI_MAX) invia();
}
