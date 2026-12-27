import type { Confronto, Statistiche } from "@catasto/shared";

export interface Intervallo {
  chiave: string;
  etichetta: string;
  n: number;
}

const data = (giorno: string) => new Date(`${giorno}T00:00:00Z`);
const testo = (d: Date, opzioni: Intl.DateTimeFormatOptions) => d.toLocaleDateString("it-IT", { ...opzioni, timeZone: "UTC" });
const GIORNO = 24 * 60 * 60 * 1000;

/**
 * Una colonna per giorno fino a 30 giorni, per settimana a 90, per mese in un
 * anno. I giorni senza visite valgono 0: ci sono anche se il server non li manda.
 */
export function raggruppa(serie: { giorno: string; n: number }[], dal: string, al: string): Intervallo[] {
  const per = new Map(serie.map((s) => [s.giorno, s.n]));
  const quanti = Math.round((data(al).getTime() - data(dal).getTime()) / GIORNO) + 1;
  const gruppi = new Map<string, Intervallo>();
  for (let i = 0; i < quanti; i += 1) {
    const d = new Date(data(dal).getTime() + i * GIORNO);
    const giorno = d.toISOString().slice(0, 10);
    const [chiave, etichetta] =
      quanti <= 31
        ? [giorno, testo(d, { day: "numeric", month: "short" })]
        : quanti <= 100
          ? [`s${Math.floor(i / 7)}`, `dal ${testo(d, { day: "numeric", month: "short" })}`]
          : [giorno.slice(0, 7), testo(d, { month: "short", year: "2-digit" })];
    const gruppo = gruppi.get(chiave) ?? { chiave, etichetta, n: 0 };
    gruppo.n += per.get(giorno) ?? 0;
    gruppi.set(chiave, gruppo);
  }
  return [...gruppi.values()];
}

/** Percentuale con un decimale: 100% solo se non manca nulla, 0% solo se non c'è nulla. */
export function quota(n: number, totale: number): string {
  if (totale <= 0) return "—";
  const parte = n / totale;
  if (parte > 0 && parte < 0.001) return "<0,1%";
  if (parte > 0.999 && parte < 1) return ">99,9%";
  return parte.toLocaleString("it-IT", { style: "percent", maximumFractionDigits: 1 });
}

/** «+12%» sul periodo precedente; null se non c'è un termine di paragone. */
export function variazione({ attuale, precedente }: Confronto): string | null {
  if (precedente === 0) return null;
  return ((attuale - precedente) / precedente).toLocaleString("it-IT", {
    style: "percent",
    maximumFractionDigits: 0,
    signDisplay: "exceptZero",
  });
}

/** Il sito raccoglieva già dati all'inizio del periodo precedente: altrimenti il confronto inganna. */
export function confrontabile({ dal, giorni, sito }: Statistiche): boolean {
  if (!sito.raccolta_dal) return false;
  return data(sito.raccolta_dal).getTime() <= data(dal).getTime() - giorni * GIORNO;
}

/** Ore in una misura leggibile: «5 ore», «3 giorni». */
export function durata(ore: number): string {
  if (ore < 1) return "meno di un'ora";
  const [n, uno, molti] = ore < 48 ? [Math.round(ore), "ora", "ore"] : [Math.round(ore / 24), "giorno", "giorni"];
  return `${n.toLocaleString("it-IT")} ${n === 1 ? uno : molti}`;
}

export const numero = (n: number): string => n.toLocaleString("it-IT", { useGrouping: "always" } as Intl.NumberFormatOptions);
