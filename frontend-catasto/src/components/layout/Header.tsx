import { useEffect, useId, useRef, useState } from "react";
import { Menu, X, Moon, Sun, ArrowLeft, HelpCircle } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import useDarkMode from "../../hooks/useDarkMode";
import { useLanguage, useT, type Lang } from "../../i18n";
import { headerMessages } from "./Header.messages";
import { useRedattore } from "../../features/admin/api";
import { useTour } from "../../features/tour/tour-context";
import { tourMessages } from "../../features/tour/tour.messages";

interface HeaderProps {
  /** Con il toggle dell'indice (Home); senza, eventualmente il ritorno alla Home. */
  isSidebarOpen?: boolean;
  setIsSidebarOpen?: (open: boolean) => void;
  showHomeLink?: boolean;
}

const LANGS: { lang: Lang; label: string; name: "langIt" | "langEn" }[] = [
  { lang: "it", label: "IT", name: "langIt" },
  { lang: "en", label: "EN", name: "langEn" },
];

/** Voce di navigazione desktop: indicatore oro fiorino sulla sezione attiva. */
const desktopNavClass = (active: boolean) =>
  `relative min-h-11 px-3 inline-flex items-center whitespace-nowrap rounded-ui text-sm font-medium transition-colors ${
    active
      ? "text-text-inverted bg-text-inverted/12 "
      : "text-text-inverted/80 hover:text-text-inverted hover:bg-text-inverted/8"
  }`;

const mobileNavClass = (active: boolean) =>
  `min-h-11 px-3 inline-flex items-center rounded-ui text-sm font-medium transition-colors ${
    active ? "bg-primary/10 text-primary font-semibold" : "text-text-main hover:bg-item-hover"
  }`;

/** Marchio geometrico astratto del registro/carta (non un logo istituzionale). */
function ArchivalMark() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="h-7 w-7 flex-shrink-0 hidden sm:block text-bg-header-border"
    >
      <rect x="4" y="3" width="20" height="22" rx="2" stroke="currentColor" strokeWidth="1.6" />
      <line x1="9" y1="8.5" x2="19" y2="8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="9" y1="13" x2="19" y2="13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.75" />
      <line x1="9" y1="17.5" x2="15.5" y2="17.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" opacity="0.55" />
      <circle cx="19" cy="18.5" r="1.5" fill="currentColor" />
    </svg>
  );
}

export default function Header({ isSidebarOpen = false, setIsSidebarOpen, showHomeLink = false }: HeaderProps) {
  const [theme, setTheme] = useDarkMode();
  const { lang, setLang } = useLanguage();
  const t = useT(headerMessages);
  const tTour = useT(tourMessages);
  const tour = useTour();
  const redattore = useRedattore();
  const menuId = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  // Il menu del telefono si chiude con Esc o toccando fuori.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const onPointer = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);

  const sections = (mobile: boolean, onNavigate?: () => void) => {
    const cls = mobile ? mobileNavClass : desktopNavClass;
    return (
      <>
        <NavLink to="/" end onClick={onNavigate} className={({ isActive }) => cls(isActive)}>
          {t("consultazione")}
        </NavLink>
        <NavLink to="/banco" onClick={onNavigate} className={({ isActive }) => cls(isActive)}>
          {t("banco")}
        </NavLink>
        <NavLink to="/mappa" onClick={onNavigate} className={({ isActive }) => cls(isActive)}>
          {t("mappa")}
        </NavLink>
        {redattore && (
          <NavLink to="/admin" onClick={onNavigate} className={({ isActive }) => cls(isActive)}>
            {t("redazione")}
          </NavLink>
        )}
      </>
    );
  };

  return (
    <header className="bg-bg-header text-text-inverted border-b border-bg-header-border flex-shrink-0 z-50 h-14 relative">
      <div className="w-full px-3 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-3">
        <div className="flex items-center h-full min-w-0 gap-2 sm:gap-3">
          {setIsSidebarOpen ? (
            <button
              type="button"
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="inline-flex items-center justify-center min-h-11 min-w-11 hover:bg-text-inverted/10 rounded-ui transition-colors cursor-pointer"
              title={isSidebarOpen ? t("closeIndex") : t("openIndex")}
              aria-label={isSidebarOpen ? t("closeIndex") : t("openIndex")}
              aria-expanded={isSidebarOpen}
            >
              {isSidebarOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          ) : showHomeLink ? (
            <Link
              to="/"
              className="inline-flex items-center justify-center min-h-11 min-w-11 hover:bg-text-inverted/10 rounded-ui transition-colors"
              title={t("backHome")}
              aria-label={t("backHome")}
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </Link>
          ) : null}

          {(setIsSidebarOpen || showHomeLink) && (
            <div className="h-7 w-px bg-text-inverted/15 flex-shrink-0" aria-hidden="true" />
          )}

          <Link to="/" className="min-w-0 flex items-center gap-2.5">
            <ArchivalMark />
            <div className="min-w-0">
              {/* Sul telefono il nome breve: quello lungo non ci sta accanto a lingua, tema e menu. */}
              <h1 className="text-xl font-semibold font-serif leading-tight tracking-tight sm:truncate transition-colors">
                <span className="sm:hidden">{t("titleShort")}</span>
                <span className="hidden sm:inline">{t("title")}</span>
                <span className="hidden lg:inline">{t("titleSuffix")}</span>
              </h1>
              <p className="sr-only text-text-inverted/75 leading-tight mt-0.5">
                {t("subtitle")}
              </p>
            </div>
          </Link>
        </div>

        <div className="flex items-center h-full gap-1.5 sm:gap-2.5 lg:gap-3 text-sm">
          <nav aria-label={t("sections")} className="hidden md:flex items-center gap-1">
            {sections(false)}
          </nav>

          <div className="hidden md:block h-6 w-px bg-text-inverted/15 mx-0.5" aria-hidden="true" />

          <button
            type="button"
            onClick={tour.start}
            className="hidden md:inline-flex min-h-11 px-2.5 items-center gap-1.5 rounded-ui text-text-inverted/80 hover:text-text-inverted hover:bg-text-inverted/10 transition-colors cursor-pointer"
            title={tTour("openAria")}
          >
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
            <span>{tTour("open")}</span>
          </button>

          {/* Selettore lingua segmentato: ogni voce porta il proprio `lang`. */}
          <div
            role="group"
            aria-label={t("language")}
            className="inline-flex items-center bg-text-inverted/10 rounded-ui p-0.5 border border-text-inverted/10"
          >
            {LANGS.map((l) => (
              <button
                key={l.lang}
                type="button"
                lang={l.lang}
                aria-pressed={lang === l.lang}
                aria-label={t(l.name)}
                onClick={() => setLang(l.lang)}
                className={`min-h-9 min-w-9 px-2 rounded-sm text-xs font-semibold transition-colors cursor-pointer ${
                  lang === l.lang
                    ? "bg-text-inverted text-bg-header shadow-xs"
                    : "text-text-inverted/80 hover:text-text-inverted"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center justify-center min-h-11 min-w-11 rounded-ui text-text-inverted/85 hover:text-text-inverted hover:bg-text-inverted/10 transition-colors cursor-pointer"
            title={theme === "dark" ? t("toLight") : t("toDark")}
            aria-label={theme === "dark" ? t("toLight") : t("toDark")}
          >
            {theme === "dark" ? <Sun className="h-[18px] w-[18px]" aria-hidden="true" /> : <Moon className="h-[18px] w-[18px]" aria-hidden="true" />}
          </button>

          {/* Sul telefono sezioni e guida passano in un menu elevato. */}
          <div ref={menuRef} className="relative md:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              className="min-h-11 px-2.5 rounded-ui text-sm font-medium hover:bg-text-inverted/10 transition-colors cursor-pointer"
            >
              {t("menu")}
            </button>
            <div
              id={menuId}
              hidden={!menuOpen}
              className="absolute right-0 top-full mt-2 w-56 bg-bg-card text-text-main border border-border-base rounded-lg shadow-lg p-2 flex flex-col gap-0.5 z-50"
            >
              <nav aria-label={t("sections")} className="flex flex-col gap-0.5">
                {sections(true, () => setMenuOpen(false))}
              </nav>
              <div className="my-1 border-t border-border-base" aria-hidden="true" />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  tour.start();
                }}
                className="min-h-11 px-3 rounded-ui text-left text-sm font-medium text-text-accent hover:text-primary hover:bg-item-hover inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                {tTour("open")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
