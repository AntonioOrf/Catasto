export const RUOLI = ["base", "admin"] as const;
export type Ruolo = (typeof RUOLI)[number];
export const RUOLO_LABELS: Record<Ruolo, string> = { base: "Redattore", admin: "Admin" };

/** Chi lavora dal pannello /admin. */
export interface Redattore {
  id: number;
  nome: string;
  ruolo: Ruolo;
}

export const NOME_REDATTORE_MAX = 100;

/** Riga della scheda Redattori, solo per gli admin. */
export interface RedattoreRiga extends Redattore {
  attivo: boolean;
  created_at: string;
  ultimo_accesso: string | null;
  decisioni: number;
  correzioni: number;
}

/** Un'operazione sugli accessi. `campo`: creazione, nome, ruolo, attivo o token. */
export interface OperazioneRedattore {
  id: number;
  redattore: string;
  campo: string;
  prima: string | null;
  dopo: string | null;
  autore: string | null;
  created_at: string;
}

export interface RedattoriElenco {
  data: RedattoreRiga[];
  storia: OperazioneRedattore[];
}

export type RedattorePatch = Partial<Pick<Redattore, "nome" | "ruolo">> & { attivo?: false };

/** Il token si vede solo in questa risposta. */
export interface RedattoreConToken {
  redattore: Redattore;
  token: string;
}
