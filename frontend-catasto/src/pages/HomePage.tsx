import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Map as MapIcon } from "lucide-react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetchFilterOptions } from "../api/catastoService";
import { EMPTY_FILTER_OPTIONS } from "../features/catasto/lib/filter-options";
import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";
import FilterPanel from "../features/catasto/components/FilterPanel";
import CatastoTable from "../features/catasto/components/CatastoTable";
import Footer from "../components/layout/Footer";

import { useFilters } from "../context/FilterContext";
import { TABLE_PAGE_SIZE, useCatastoData } from "../hooks/useCatastoData";
import { useCatastoSidebar } from "../hooks/useCatastoSidebar";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { DESKTOP_QUERY, useIsDesktop } from "../hooks/useMediaQuery";
import { useLanguage, useT } from "../i18n";
import Tabs from "../components/common/Tabs";
import { tabIds } from "../components/common/tab-ids";
import StatsPanel from "../features/catasto/components/stats/StatsPanel";
import { fuocoDaUrl, senzaFuoco } from "../features/catasto/lib/url-fuoco";
import { EMPTY_SIMPLE_FILTERS, type SearchParams } from "../features/catasto/lib/simple-filters";
import { homePageMessages } from "./HomePage.messages";
import CompareBar from "../features/compare/components/CompareBar";
import { useTour } from "../features/tour/tour-context";
import { urlMappa } from "../features/mappa/lib/ricerca";

type ResultsView = "table" | "stats";

/** Attesa dopo l'ultimo tasto: scrivere "Rossi" non deve lanciare cinque ricerche. */
const SEARCH_DEBOUNCE_MS = 350;


export default function HomePage() {
  const isDesktop = useIsDesktop();
  // Aperta di default solo dove c'è spazio per affiancarla alla tabella.
  const [isSidebarOpen, setIsSidebarOpen] = useState(
    () => typeof window !== "undefined" && window.matchMedia(DESKTOP_QUERY).matches,
  );

  const tableRowsRef = useRef<Record<number, HTMLElement | null>>({});
  const mainContentRef = useRef<HTMLElement>(null);

  const { filters, searchParams } = useFilters();
  const ricerca = useDebouncedValue(searchParams, SEARCH_DEBOUNCE_MS);
  // `?fuoco=<id>` mostra una sola scheda, già aperta: ci arrivano i link della redazione.
  const [params, setParams] = useSearchParams();
  const soloFuoco = fuocoDaUrl(params);
  const [targetScrolledId, setTargetScrolledId] = useState<number | null>(soloFuoco);
  const search = useMemo<SearchParams>(
    () => (soloFuoco ? { ...EMPTY_SIMPLE_FILTERS, sortBy: ricerca.sortBy, sortOrder: ricerca.sortOrder, advancedMode: false, ast: ricerca.ast, ids: String(soloFuoco) } : ricerca),
    [soloFuoco, ricerca],
  );
  const mostraTutti = useCallback(() => setParams((p) => senzaFuoco(p), { replace: true }), [setParams]);
  // Cercare altro vuol dire lasciare la scheda sola.
  const arrivo = useRef(ricerca);
  useEffect(() => {
    if (soloFuoco && arrivo.current !== ricerca) mostraTutti();
    arrivo.current = ricerca;
  }, [ricerca, soloFuoco, mostraTutti]);

  const { lang } = useLanguage();
  const t = useT(homePageMessages);
  // Le statistiche si calcolano solo con la scheda aperta.
  const [view, setView] = useState<ResultsView>("table");

  // Alla prima visita il percorso guidato, ma non sopra un link condiviso
  // (#q= o #confronta=), che va mostrato subito.
  const tour = useTour();
  useEffect(() => {
    if (!window.location.hash && !soloFuoco) tour.startIfFirstVisit();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo all'arrivo sulla pagina
  }, []);

  // Le opzioni geografiche dipendono dal livello superiore selezionato, le
  // etichette di lookup dalla lingua: entrambe nella chiave, così tornare a
  // una lingua già vista è immediato e nel frattempo restano le opzioni di prima.
  const geo = { serie: filters.filterSerie, quartiere: filters.filterQuartiere, piviere: filters.filterPiviere };
  const { data: filterOptions = EMPTY_FILTER_OPTIONS } = useQuery({
    queryKey: ["filterOptions", lang, geo],
    queryFn: ({ signal }) => fetchFilterOptions(geo, signal),
    placeholderData: keepPreviousData,
    // Cambiano solo con un reimport del dump o un import di traduzioni.
    staleTime: 30 * 60 * 1000,
  });

  const {
    data,
    loading,
    fetching,
    stale,
    error,
    page,
    setPage,
    totalPages,
    totalRecords,
    expandedId,
    parentiData,
    loadingParenti,
    handleRowClick,
    retry,
  } = useCatastoData(search);

  const { sidebarData, sidebarLoading, sidebarError, loadMoreSidebar, hasMore, syncSidebarToPage } =
    useCatastoSidebar(search);

  const scrollToRow = useCallback((id: number) => {
    tableRowsRef.current[id]?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  // Dopo un cambio di pagina chiesto dall'indice: la riga esiste solo quando
  // i dati della nuova pagina sono arrivati. Finché a schermo restano quelli
  // della pagina precedente (stale) si aspetta; con un errore si rinuncia.
  useEffect(() => {
    if (targetScrolledId === null) return;
    if (error) {
      setTargetScrolledId(null);
      return;
    }
    if (loading || stale) return;
    if (tableRowsRef.current[targetScrolledId]) {
      scrollToRow(targetScrolledId);
      handleRowClick(targetScrolledId);
    }
    setTargetScrolledId(null);
  }, [data, loading, stale, error, targetScrolledId, scrollToRow, handleRowClick]);

  const handlePageChange = useCallback(
    (newPage: number) => {
      if (newPage < 1 || newPage > totalPages) return;
      setPage(newPage);
      syncSidebarToPage(newPage, TABLE_PAGE_SIZE);
      if (mainContentRef.current) mainContentRef.current.scrollTop = 0;
    },
    [totalPages, setPage, syncSidebarToPage],
  );

  const handleSidebarClick = useCallback(
    (idFuoco: number) => {
      if (!isDesktop) setIsSidebarOpen(false);
      setView("table");

      const index = sidebarData.findIndex((item) => item.id === idFuoco);
      if (index === -1) return;

      const targetPage = Math.floor(index / TABLE_PAGE_SIZE) + 1;
      if (targetPage === page) {
        scrollToRow(idFuoco);
        handleRowClick(idFuoco);
      } else {
        setTargetScrolledId(idFuoco);
        handlePageChange(targetPage);
      }
    },
    [isDesktop, sidebarData, page, scrollToRow, handlePageChange, handleRowClick],
  );

  return (
    <div className="h-screen flex flex-col bg-bg-main text-text-main overflow-hidden">
      <Header isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />

      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          sidebarLoading={sidebarLoading}
          sidebarError={sidebarError}
          sidebarData={sidebarData}
          expandedId={expandedId}
          targetScrolledId={targetScrolledId}
          handleSidebarClick={handleSidebarClick}
          loadMoreSidebar={loadMoreSidebar}
          totalRecords={totalRecords}
          hasMore={hasMore}
        />

        <main ref={mainContentRef} className="flex-1 overflow-y-auto relative w-full flex flex-col">
          <div className="w-full px-3 sm:px-4 py-3 md:py-4 flex-1">
            <FilterPanel loading={fetching} onRefresh={retry} filterOptions={filterOptions} />

            {/* Schede e link alla mappa sulla stessa riga; a capo se non ci stanno. */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-strong mb-3">
              <div className="min-w-0">
                <Tabs
                  idPrefix="results"
                  label={t("views")}
                  tabs={[
                    { key: "table", label: t("table") },
                    { key: "stats", label: t("stats") },
                  ]}
                  selected={view}
                  onSelect={setView}
                />
              </div>
              <div className="pb-2">
                <Link
                  to={urlMappa(search)}
                  className="min-h-10 inline-flex items-center gap-1.5 px-3 rounded-ui border border-border-base bg-bg-card hover:bg-item-hover text-sm font-medium text-primary shadow-xs transition-colors"
                >
                  <MapIcon className="h-4 w-4" aria-hidden="true" />
                  {t("seeOnMap")}
                </Link>
              </div>
            </div>

            <div
              role="tabpanel"
              id={tabIds("results", "table").panel}
              aria-labelledby={tabIds("results", "table").tab}
              hidden={view !== "table"}
            >
              {soloFuoco && (
                <p className="mb-3 flex flex-wrap items-center gap-x-3 text-sm text-text-main">
                  {t("oneHousehold", { id: soloFuoco })}
                  <button
                    type="button"
                    onClick={mostraTutti}
                    className="min-h-10 font-semibold text-primary hover:underline underline-offset-4 cursor-pointer"
                  >
                    {t("showAll")}
                  </button>
                </p>
              )}
              <CatastoTable
                isDesktop={isDesktop}
                search={search}
                data={data}
                totalRecords={totalRecords}
                loading={loading}
                fetching={fetching}
                stale={stale}
                error={error}
                tableRowsRef={tableRowsRef}
                handleRowClick={handleRowClick}
                expandedId={expandedId}
                loadingParenti={loadingParenti}
                parentiData={parentiData}
                page={page}
                totalPages={totalPages}
                handlePageChange={handlePageChange}
                onRetry={retry}
              />
            </div>

            <div
              role="tabpanel"
              id={tabIds("results", "stats").panel}
              aria-labelledby={tabIds("results", "stats").tab}
              hidden={view !== "stats"}
            >
              {view === "stats" && <StatsPanel search={search} />}
            </div>
          </div>
          <Footer />
          <CompareBar />
        </main>
      </div>
    </div>
  );
}
