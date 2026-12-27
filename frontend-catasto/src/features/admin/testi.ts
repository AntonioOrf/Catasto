import type { ModificaDato, Segnalazione } from "@catasto/shared";

/** A cosa si riferisce: il nome del fuoco o del luogo, altrimenti il numero. */
export const oggetto = (s: Segnalazione): string => {
  if (s.id_registrazione !== null) return s.nome_luogo || `Luogo ${s.id_registrazione}`;
  if (s.id_fuoco !== null) return s.nome_fuoco || `Fuoco ${s.id_fuoco}`;
  return "Segnalazione generale";
};

export const giorno = (iso: string) =>
  new Date(iso).toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" });

export const giornoEOra = (iso: string) => new Date(iso).toLocaleString("it-IT", { dateStyle: "long", timeStyle: "short" });

/** Da dove viene una modifica: una segnalazione, l'iniziativa di un redattore o una correzione del sito. */
export const provenienza = (m: Pick<ModificaDato, "redattore" | "id_segnalazione">): string => {
  if (m.redattore === null) return "Correzione del sito";
  return m.id_segnalazione === null ? "Modifica a mano" : `Da segnalazione #${m.id_segnalazione}`;
};
