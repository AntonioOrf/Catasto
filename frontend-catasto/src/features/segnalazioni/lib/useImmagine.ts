import { useCallback, useEffect, useRef, useState } from "react";
import { comprimiImmagine, ImmagineNonValida, type ErroreImmagine } from "./comprimi-immagine";

interface Stato {
  /** Anteprima e contenuto: `data:image/jpeg;base64,...`. */
  dataUrl: string | null;
  inCorso: boolean;
  errore: ErroreImmagine | null;
}

const VUOTA: Stato = { dataUrl: null, inCorso: false, errore: null };

export function useImmagine() {
  const [stato, setStato] = useState<Stato>(VUOTA);
  // Una compressione superata da un'altra scelta, o dalla chiusura, non deve scrivere.
  const giro = useRef(0);
  useEffect(() => () => void giro.current++, []);

  const togli = useCallback(() => {
    giro.current++;
    setStato(VUOTA);
  }, []);

  const scegli = useCallback(async (file: File) => {
    const mio = ++giro.current;
    setStato({ ...VUOTA, inCorso: true });
    let esito: Stato;
    try {
      esito = { ...VUOTA, dataUrl: await comprimiImmagine(file) };
    } catch (error) {
      esito = { ...VUOTA, errore: error instanceof ImmagineNonValida ? error.motivo : "formato" };
    }
    if (mio === giro.current) setStato(esito);
  }, []);

  return { ...stato, base64: stato.dataUrl?.slice(stato.dataUrl.indexOf(",") + 1) ?? null, scegli, togli };
}

export type Immagine = ReturnType<typeof useImmagine>;
