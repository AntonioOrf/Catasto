import { HttpError } from "./validation.js";

/**
 * Esegue al massimo `max` lavori insieme; gli altri aspettano in ordine di
 * arrivo. Oltre `maxInAttesa` si rifiuta subito: una coda senza tetto
 * crescerebbe per tutta la durata di un sovraccarico.
 */
export function limitaConcorrenza(max: number, maxInAttesa: number) {
  let attivi = 0;
  const attesa: (() => void)[] = [];

  return async <T>(lavoro: () => Promise<T>): Promise<T> => {
    if (attivi < max) {
      attivi++;
    } else {
      if (attesa.length >= maxInAttesa) throw new HttpError(503, "Troppe richieste in corso. Riprova tra poco.");
      // Chi finisce cede il proprio posto: `attivi` non cambia.
      await new Promise<void>((resolve) => attesa.push(resolve));
    }
    try {
      return await lavoro();
    } finally {
      const prossimo = attesa.shift();
      if (prossimo) prossimo();
      else attivi--;
    }
  };
}
