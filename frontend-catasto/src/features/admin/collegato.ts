/**
 * Segno che in questo browser c'è un accesso alla redazione. Non dà alcun
 * diritto, quelli li controlla il server: evita solo che ogni visitatore del
 * sito pubblico chieda al server se è un redattore.
 */
const CHIAVE = "catasto-redazione";

export const eraCollegato = (): boolean => {
  try {
    return localStorage.getItem(CHIAVE) === "1";
  } catch {
    return false;
  }
};

export const ricordaCollegato = (collegato: boolean): void => {
  try {
    if (collegato) localStorage.setItem(CHIAVE, "1");
    else localStorage.removeItem(CHIAVE);
  } catch {
    // Memoria del browser bloccata: il pannello funziona, sul sito mancano i pulsanti.
  }
};
