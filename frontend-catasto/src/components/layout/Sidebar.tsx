import React, { useRef, useState, useEffect } from "react";
import type { SidebarItem } from "@catasto/shared";
import Spinner from "../common/Spinner";
import { useIsDesktop } from "../../hooks/useMediaQuery";
import { useLanguage, useT } from "../../i18n";
import { sidebarMessages } from "./Sidebar.messages";

/** Altezza fissa delle voci: la lista è virtualizzata e calcola le posizioni. */
const ITEM_HEIGHT = 46;

interface SidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  sidebarLoading: boolean;
  sidebarError: boolean;
  sidebarData: SidebarItem[];
  expandedId: number | null;
  targetScrolledId: number | null;
  handleSidebarClick: (id: number) => void;
  loadMoreSidebar: () => void;
  hasMore: boolean;
  /** Fuochi della ricerca, mostrati accanto al titolo. */
  totalRecords: number;
}

export default React.memo(function Sidebar({
  isSidebarOpen,
  setIsSidebarOpen,
  sidebarLoading,
  sidebarError,
  sidebarData,
  expandedId,
  targetScrolledId,
  handleSidebarClick,
  loadMoreSidebar,
  hasMore,
  totalRecords,
}: SidebarProps) {
  const t = useT(sidebarMessages);
  const { locale } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const asideRef = useRef<HTMLElement>(null);
  const [scrollTop, setScrollTop] = useState(0);

  // Chiusa, la sidebar è larga 0 ma le voci restano nel DOM: senza inert il
  // Tab e gli screen reader finirebbero su centinaia di pulsanti invisibili.
  // Attributo impostato a mano perché React 18 non lo riconosce come prop.
  useEffect(() => {
    asideRef.current?.toggleAttribute("inert", !isSidebarOpen);
  }, [isSidebarOpen]);
  const [containerHeight, setContainerHeight] = useState(0);

  // Su mobile la sidebar è un overlay: Esc la chiude come una modale.
  const isDesktop = useIsDesktop();
  useEffect(() => {
    if (!isSidebarOpen || isDesktop) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      setIsSidebarOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSidebarOpen, isDesktop, setIsSidebarOpen]);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setContainerHeight(containerRef.current.clientHeight);
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isSidebarOpen]);

  useEffect(() => {
    if (expandedId && sidebarData.length > 0) {
      const index = sidebarData.findIndex((item) => item.id === expandedId);
      if (index !== -1 && containerRef.current) {
        const targetScrollTop = index * ITEM_HEIGHT;
        containerRef.current.scrollTo({
          top: targetScrollTop,
          behavior: "smooth",
        });
      }
    }
  }, [expandedId, sidebarData]);

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    setScrollTop(scrollTop);
    if (hasMore && !sidebarLoading && scrollHeight - scrollTop - clientHeight < 200) {
      loadMoreSidebar();
    }
  };

  const totalHeight = sidebarData.length * ITEM_HEIGHT;

  let startNode = Math.floor(scrollTop / ITEM_HEIGHT);
  let visibleNodeCount = Math.ceil(containerHeight / ITEM_HEIGHT);
  startNode = Math.max(0, startNode - 2);
  visibleNodeCount = Math.min(sidebarData.length - startNode, visibleNodeCount + 4);

  const visibleItems = [];
  for (let i = 0; i < visibleNodeCount; i++) {
    const index = startNode + i;
    if (index >= sidebarData.length) break;

    const row = sidebarData[index];
    const isSelected = expandedId === row.id || targetScrolledId === row.id;

    visibleItems.push(
      <div
        key={`idx-${row.id}`}
        style={{
          position: "absolute",
          top: index * ITEM_HEIGHT,
          height: ITEM_HEIGHT,
          width: "100%",
          padding: 0,
        }}
      >
        <button
          type="button"
          onClick={() => handleSidebarClick(row.id)}
          aria-current={isSelected ? "true" : undefined}
          className={`
            w-full text-left px-4 py-1 text-sm transition-colors h-full flex flex-col justify-center cursor-pointer border-b
            ${
              isSelected
                ? "bg-item-selected text-white border-item-selected"
                : "bg-transparent border-border-base/70 hover:bg-item-hover text-text-main"
            }
          `}
        >
          <div className="font-semibold truncate font-serif text-[15px] leading-snug">{row.nome}</div>
          <div className={`text-xs truncate ${isSelected ? "text-white/85" : "text-text-accent"}`}>
            {row.mestiere || t("noOccupation")}
          </div>
        </button>
      </div>,
    );
  }

  return (
    <>
      {isSidebarOpen && (
        <div
          className="absolute inset-0 bg-black/40 z-30 lg:hidden backdrop-blur-[2px]"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        ref={asideRef}
        aria-label={t("ariaLabel")}
        className={`
          bg-bg-sidebar border-r border-border-base flex flex-col
          transition-all duration-300 ease-in-out motion-reduce:transition-none
          absolute top-0 left-0 bottom-0 z-30 lg:static
          ${isSidebarOpen ? "w-[82%] sm:w-72 translate-x-0 shadow-lg lg:shadow-none" : "w-0 -translate-x-full opacity-0 lg:w-0 overflow-hidden"}
        `}
      >
        <div
          className="px-4 bg-bg-sidebar border-b border-border-base flex items-center justify-between gap-2 whitespace-nowrap overflow-hidden flex-shrink-0"
          style={{ height: "44px" }}
        >
          <h2 className="font-semibold text-accent-strong text-sm small-caps">{t("title")}</h2>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-bg-subtle text-accent-strong text-xs font-semibold tabular-nums">
            <span className="sr-only">{t("countLabel")} </span>
            {totalRecords.toLocaleString(locale)}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto relative py-1" ref={containerRef} onScroll={onScroll}>
          {sidebarData.length > 0 ? (
            <div style={{ height: totalHeight, position: "relative" }}>
              {visibleItems}
              {sidebarLoading && hasMore && (
                <div className="absolute w-full flex justify-center py-4" style={{ top: totalHeight - ITEM_HEIGHT }}>
                  <Spinner className="h-6 w-6" label={t("loadingMore")} />
                </div>
              )}
            </div>
          ) : sidebarLoading ? (
            <div className="p-6 text-center text-sm text-text-accent italic">{t("loading")}</div>
          ) : sidebarError ? (
            <div role="alert" className="p-6 text-center text-sm text-text-main">
              <p>{t("loadError")}</p>
              {/* Nessuna pagina caricata: la prossima da chiedere è la prima. */}
              <button type="button" onClick={loadMoreSidebar} className="min-h-11 px-3 font-semibold text-primary hover:underline">
                {t("retry")}
              </button>
            </div>
          ) : (
            <div className="p-6 text-center text-sm text-text-accent">{t("noResults")}</div>
          )}
        </div>
      </aside>
    </>
  );
});
