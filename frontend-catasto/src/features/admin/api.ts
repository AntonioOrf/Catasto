import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import type {
  CorrezioneInput,
  FuocoCorreggibile,
  ModificheElenco,
  IndicatoreDati,
  Periodo,
  Redattore,
  RedattoreConToken,
  RedattorePatch,
  RedattoriElenco,
  Ruolo,
  SegnalazioneDecisione,
  SegnalazioneDettaglio,
  SegnalazioniElenco,
  Statistiche,
  StatoSegnalazione,
  StatoSistema,
  TipoSegnalazione,
} from "@catasto/shared";
import { ApiError, apiRequest } from "../../api/client";
import { eraCollegato, ricordaCollegato } from "./collegato";

const SESSIONE = ["admin-sessione"] as const;
const SEGNALAZIONI = ["admin-segnalazioni"] as const;

/** Ogni quanto si rilegge il pannello aperto, per vedere il lavoro degli altri redattori. */
const AGGIORNAMENTO_MS = 10_000;

/**
 * Percorsi relativi, mai API_URL: il cookie d'accesso è `SameSite=Strict` e
 * parte solo verso la stessa origine. In sviluppo ci pensa il proxy di Vite.
 */
const richiesta = <T,>(percorso: string, errore: string, metodo = "GET", corpo?: unknown) =>
  apiRequest<T>(
    `/api/admin${percorso}`,
    errore,
    {
      method: metodo,
      ...(corpo === undefined ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo) }),
    },
    "",
  );

export const urlImmagine = (id: number) => `/api/admin/segnalazioni/${id}/immagine`;

/** Accesso scaduto o revocato mentre si lavora: si torna alla pagina di accesso. */
async function conAccesso<T>(client: QueryClient, lavoro: Promise<T>): Promise<T> {
  try {
    return await lavoro;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      ricordaCollegato(false);
      client.setQueryData(SESSIONE, null);
    }
    throw error;
  }
}

/** Il redattore collegato, o null. */
export const useSessione = (enabled = true) =>
  useQuery({
    queryKey: SESSIONE,
    enabled,
    queryFn: async () => {
      try {
        const { data } = await richiesta<{ data: Redattore }>("/sessione", "Impossibile verificare l'accesso");
        ricordaCollegato(true);
        return data;
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          ricordaCollegato(false);
          return null;
        }
        throw error;
      }
    },
    staleTime: Infinity,
    retry: false,
  });

/** Il redattore collegato, per i pulsanti sul sito pubblico: chi non ha mai fatto l'accesso non genera richieste. */
export const useRedattore = (): Redattore | null => useSessione(eraCollegato()).data ?? null;

export function useAccedi() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => richiesta<{ data: Redattore }>("/sessione", "Accesso non riuscito", "POST", { token }),
    onSuccess: ({ data }) => {
      ricordaCollegato(true);
      client.setQueryData(SESSIONE, data);
    },
  });
}

export function useEsci() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => richiesta<unknown>("/sessione", "Uscita non riuscita", "DELETE"),
    onSuccess: () => {
      ricordaCollegato(false);
      client.setQueryData(SESSIONE, null);
      // Contengono dati personali di chi segnala e dei redattori: non restano in memoria.
      client.removeQueries({ predicate: (q) => String(q.queryKey[0]).startsWith("admin-") && q.queryKey[0] !== SESSIONE[0] });
    },
  });
}

export interface FiltriElenco {
  stato: StatoSegnalazione;
  tipo: TipoSegnalazione | null;
  q: string;
  page: number;
}

export function useElenco({ stato, tipo, q, page }: FiltriElenco) {
  const client = useQueryClient();
  const params = new URLSearchParams({ stato, page: String(page), ...(tipo ? { tipo } : {}), ...(q ? { q } : {}) });
  return useQuery({
    queryKey: [...SEGNALAZIONI, "elenco", params.toString()],
    queryFn: () =>
      conAccesso(client, richiesta<SegnalazioniElenco>(`/segnalazioni?${params}`, "Impossibile caricare le segnalazioni")),
    placeholderData: (precedente) => precedente,
    refetchInterval: AGGIORNAMENTO_MS,
    retry: false,
  });
}

export function useDettaglio(id: number) {
  const client = useQueryClient();
  return useQuery({
    queryKey: [...SEGNALAZIONI, "dettaglio", id],
    queryFn: async () =>
      (
        await conAccesso(
          client,
          richiesta<{ data: SegnalazioneDettaglio }>(`/segnalazioni/${id}`, "Impossibile caricare la segnalazione"),
        )
      ).data,
    refetchInterval: AGGIORNAMENTO_MS,
    retry: false,
  });
}

export function useDecidi(id: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (decisione: SegnalazioneDecisione) =>
      conAccesso(client, richiesta<unknown>(`/segnalazioni/${id}`, "Decisione non salvata", "PATCH", decisione)),
    // Anche dopo un errore: un 409 vuol dire che qualcun altro ha già deciso.
    onSettled: () => client.invalidateQueries({ queryKey: SEGNALAZIONI }),
  });
}

/** Il fuoco da correggere. Non si rilegge da solo: `prima` deve restare il valore che il redattore ha visto. */
export function useFuocoCorreggibile(id: number) {
  const client = useQueryClient();
  return useQuery({
    queryKey: ["admin-fuoco", id],
    queryFn: async () =>
      (await conAccesso(client, richiesta<{ data: FuocoCorreggibile }>(`/fuochi/${id}`, "Impossibile caricare il fuoco"))).data,
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
  });
}

export function useCorreggiFuoco(id: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (correzione: CorrezioneInput) =>
      conAccesso(client, richiesta<unknown>(`/fuochi/${id}`, "Modifiche non salvate", "PATCH", correzione)),
    // Il dato compare in tabella, mappa, statistiche e pannello: si rilegge tutto ciò che è a schermo,
    // tranne il modulo, che dopo un conflitto deve tenere il valore letto all'apertura.
    onSuccess: () => client.invalidateQueries({ predicate: (q) => q.queryKey[0] !== "admin-fuoco" }),
  });
}

/** Le modifiche ai dati, le più recenti prima; anche queste si aggiornano da sole. */
export function useModifiche({ q, page }: { q: string; page: number }) {
  const client = useQueryClient();
  const query = new URLSearchParams({ q, page: String(page) });
  return useQuery({
    queryKey: ["admin-modifiche", q, page],
    queryFn: () => conAccesso(client, richiesta<ModificheElenco>(`/modifiche?${query}`, "Impossibile caricare le modifiche")),
    placeholderData: (precedente) => precedente,
    refetchInterval: AGGIORNAMENTO_MS,
    retry: false,
  });
}

/** Lettura di una sezione del pannello, senza rilettura automatica. */
function useSezione<T>(chiave: readonly unknown[], percorso: string, errore: string) {
  const client = useQueryClient();
  return useQuery({
    queryKey: chiave,
    queryFn: () => conAccesso(client, richiesta<T>(percorso, errore)),
    placeholderData: keepPreviousData,
    retry: false,
  });
}

export const useStatistiche = (giorni: Periodo) =>
  useSezione<{ data: Statistiche }>(["admin-statistiche", giorni], `/statistiche?giorni=${giorni}`, "Impossibile caricare le statistiche");

export const useQualita = () =>
  useSezione<{ data: IndicatoreDati[] }>(["admin-qualita"], "/qualita", "Impossibile caricare gli indicatori");

export const useSistema = () =>
  useSezione<{ data: StatoSistema }>(["admin-sistema"], "/sistema", "Impossibile leggere lo stato del sistema");

export function useSvuotaCache() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => conAccesso(client, richiesta<unknown>("/cache", "Cache non svuotata", "POST")),
  });
}

const REDATTORI = ["admin-redattori"] as const;
export const useRedattori = () => useSezione<RedattoriElenco>(REDATTORI, "/redattori", "Impossibile caricare i redattori");

/** Operazioni sugli accessi: dopo ognuna si rileggono elenco e sessione (il proprio nome può cambiare). */
function useOperazione<V, T>(lavoro: (v: V) => Promise<T>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (v: V) => conAccesso(client, lavoro(v)),
    onSettled: () =>
      Promise.all([client.invalidateQueries({ queryKey: REDATTORI }), client.invalidateQueries({ queryKey: SESSIONE })]),
  });
}

export const useCreaRedattore = () =>
  useOperazione((nuovo: { nome: string; ruolo: Ruolo }) =>
    richiesta<{ data: RedattoreConToken }>("/redattori", "Redattore non creato", "POST", nuovo),
  );

export const useAggiornaRedattore = () =>
  useOperazione(({ id, ...patch }: RedattorePatch & { id: number }) =>
    richiesta<unknown>(`/redattori/${id}`, "Modifica non salvata", "PATCH", patch),
  );

export const useNuovoToken = () =>
  useOperazione((id: number) => richiesta<{ data: RedattoreConToken }>(`/redattori/${id}/token`, "Token non creato", "POST"));

export const useEliminaRedattore = () =>
  useOperazione((id: number) => richiesta<unknown>(`/redattori/${id}`, "Redattore non eliminato", "DELETE"));
