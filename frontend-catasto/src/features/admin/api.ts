import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import type {
  Redattore,
  SegnalazioneDecisione,
  SegnalazioneDettaglio,
  SegnalazioniElenco,
  StatoSegnalazione,
  TipoSegnalazione,
} from "@catasto/shared";
import { ApiError, apiRequest } from "../../api/client";

const SESSIONE = ["admin-sessione"] as const;
const SEGNALAZIONI = ["admin-segnalazioni"] as const;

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

/** Accesso scaduto o revocato mentre si lavora: si torna alla pagina di accesso. */
async function conAccesso<T>(client: QueryClient, lavoro: Promise<T>): Promise<T> {
  try {
    return await lavoro;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) client.setQueryData(SESSIONE, null);
    throw error;
  }
}

/** Il redattore collegato, o null. */
export const useSessione = () =>
  useQuery({
    queryKey: SESSIONE,
    queryFn: async () => {
      try {
        return (await richiesta<{ data: Redattore }>("/sessione", "Impossibile verificare l'accesso")).data;
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null;
        throw error;
      }
    },
    staleTime: Infinity,
    retry: false,
  });

export function useAccedi() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => richiesta<{ data: Redattore }>("/sessione", "Accesso non riuscito", "POST", { token }),
    onSuccess: ({ data }) => client.setQueryData(SESSIONE, data),
  });
}

export function useEsci() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => richiesta<unknown>("/sessione", "Uscita non riuscita", "DELETE"),
    onSuccess: () => {
      client.setQueryData(SESSIONE, null);
      // Contengono email di chi ha segnalato: non restano in memoria.
      client.removeQueries({ queryKey: SEGNALAZIONI });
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
