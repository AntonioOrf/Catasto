import { useEffect } from "react";
import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { fetchFuochi, fetchParentiData } from "../api/catastoService";
import { userMessage } from "../api/client";
import type { SearchParams } from "../features/catasto/lib/simple-filters";
import { conta } from "../features/visite/conta";
import { useLanguage } from "../i18n";

export const FUOCHI_PER_VOLTA = 20;

/** Fuochi di un luogo della mappa, un blocco alla volta, e la famiglia di quello aperto. */
export function useFuochiSoggetto(search: SearchParams, aperto: number | null, fallback: string) {
  const { lang } = useLanguage();
  const query = useInfiniteQuery({
    queryKey: ["fuochiSoggetto", lang, search],
    queryFn: ({ pageParam, signal }) => fetchFuochi(search, "table", pageParam, FUOCHI_PER_VOLTA, signal),
    initialPageParam: 1,
    getNextPageParam: ({ pagination }) => (pagination && pagination.page < pagination.totalPages ? pagination.page + 1 : undefined),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60 * 1000,
  });
  useEffect(() => {
    if (aperto !== null) conta("scheda");
  }, [aperto]);
  const { data: parenti = [], isLoading: loadingParenti } = useQuery({
    queryKey: ["parenti", lang, aperto],
    queryFn: ({ signal }) => fetchParentiData(aperto as number, signal),
    enabled: aperto !== null,
    staleTime: 10 * 60 * 1000,
  });
  return {
    fuochi: query.data?.pages.flatMap((p) => p.data) ?? [],
    totale: query.data?.pages[0]?.pagination?.total ?? null,
    loading: query.isLoading,
    fetching: query.isFetching,
    error: query.isError ? userMessage(query.error, fallback, lang) : null,
    retry: () => void query.refetch(),
    altri: query.hasNextPage,
    caricaAltri: () => void query.fetchNextPage(),
    parenti,
    loadingParenti,
  };
}
