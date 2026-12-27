import { useMemo, useState } from "react";
import { Search, MapPin, BookMarked, RefreshCw, SlidersHorizontal, RotateCcw, X, type LucideIcon } from "lucide-react";
import type { FilterOption, FilterOptions } from "@catasto/shared";

import CustomAutocomplete from "../../../components/common/CustomAutocomplete";
import CustomNumberInput from "../../../components/common/CustomNumberInput";
import { useFilters } from "../../../context/FilterContext";
import type { SimpleFilterKey } from "../lib/simple-filters";
import AdvancedSearchPanel from "./AdvancedSearchPanel";
import { useT } from "../../../i18n";
import { filterPanelMessages, type FilterPanelMessageKey } from "./FilterPanel.messages";
import GlossaryTerm from "../../glossary/GlossaryTerm";

type MsgKey = FilterPanelMessageKey;

interface FilterPanelProps {
  /** Richiesta in corso, anche con risultati già a schermo: fa girare l'icona. */
  loading: boolean;
  /** Ripete la ricerca corrente (i filtri si applicano già da soli). */
  onRefresh: () => void;
  filterOptions: FilterOptions;
}

interface SelectFilter {
  key: SimpleFilterKey;
  label: MsgKey;
  options: keyof FilterOptions;
  placeholder?: MsgKey;
  /** Voce del glossario spiegata accanto all'etichetta. */
  term?: string;
}

interface RangeFilter {
  label: MsgKey;
  min: SimpleFilterKey;
  max: SimpleFilterKey;
  term: string;
}

const TEXT_FILTERS: { key: SimpleFilterKey; label: MsgKey; placeholder: MsgKey; icon: LucideIcon; narrow?: boolean; term?: string }[] = [
  { key: "searchPersona", label: "searchPersona", placeholder: "searchPersonaPh", icon: Search },
  { key: "searchLocalita", label: "searchLocalita", placeholder: "searchLocalitaPh", icon: MapPin },
  { key: "filterVolume", label: "volume", placeholder: "volumePh", icon: BookMarked, narrow: true, term: "campione" },
];

const ATTRIBUTE_FILTERS: SelectFilter[] = [
  { key: "filterMestiere", label: "mestiere", options: "mestieri", placeholder: "mestierePh", term: "mestiere" },
  { key: "filterRapporto", label: "rapporto", options: "rapporto", term: "rapporto" },
  { key: "filterBestiame", label: "bestiame", options: "bestiame", term: "bestiame" },
  { key: "filterImmigrazione", label: "immigrazione", options: "immigrazione", term: "immigrazione" },
  { key: "filterParticolaritaParente", label: "particolaritaParente", options: "particolaritaParente", term: "particolarita" },
  { key: "filterCasa", label: "casa", options: "casa", term: "casa" },
];

/** I luoghi omonimi sono un'opzione sola («3,7»); dalla mappa può arrivare uno solo dei suoi id. */
const opzioneHaId = (o: FilterOption, valore: string) =>
  valore !== "" && (o.id.toString() === valore || o.id.toString().split(",").includes(valore));

/** In ordine gerarchico: cambiare un livello azzera i successivi (vedi GEO_CASCADE). */
const GEO_FILTERS: SelectFilter[] = [
  { key: "filterSerie", label: "serie", options: "serie", placeholder: "seriePh", term: "serie" },
  { key: "filterQuartiere", label: "quartiere", options: "quartieri", placeholder: "quartierePh", term: "quartiere" },
  { key: "filterPiviere", label: "piviere", options: "pivieri", placeholder: "piviereP", term: "piviere" },
  { key: "filterPopolo", label: "popolo", options: "popoli", placeholder: "popoloPh", term: "popolo" },
];

const RANGE_FILTERS: RangeFilter[] = [
  { label: "fortune", min: "filterFortuneMin", max: "filterFortuneMax", term: "fortune" },
  { label: "credito", min: "filterCreditoMin", max: "filterCreditoMax", term: "credito" },
  { label: "creditoM", min: "filterCreditoMMin", max: "filterCreditoMMax", term: "credito_m" },
  { label: "imponibile", min: "filterImponibileMin", max: "filterImponibileMax", term: "imponibile" },
  { label: "deduzioni", min: "filterDeduzioniMin", max: "filterDeduzioniMax", term: "deduzioni" },
];

const fieldId = (key: string) => `f-${key}`;

const inputClasses =
  "block w-full min-h-11 pr-3 py-2.5 rounded-ui border border-border-strong bg-bg-card text-text-main hover:border-primary/70 focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary text-sm md:text-base placeholder:text-text-accent/80 transition-colors";
const labelClasses = "block text-xs font-semibold text-accent-strong mb-1.5";
const smallLabelClasses = "block text-xs font-semibold text-accent-strong mb-1.5";
const sectionTitleClasses = "text-accent-strong font-semibold text-sm small-caps mb-3";
const segmentClasses = "min-h-10 px-3.5 md:px-4 rounded-sm text-sm font-medium transition-all cursor-pointer";
const segmentOnClasses = "bg-bg-card text-accent-strong font-semibold shadow-xs";
const segmentOffClasses = "text-text-accent hover:text-text-main";
const actionButtonClasses =
  "w-full md:w-auto px-4 rounded-ui transition-colors flex justify-center items-center gap-2 min-h-11 text-sm font-semibold whitespace-nowrap cursor-pointer";

export default function FilterPanel({ loading, onRefresh, filterOptions }: FilterPanelProps) {
  const {
    filters,
    setFilter,
    activeFilterCount,
    advancedFilterCount,
    astConditionCount,
    resetFilters,
    advancedMode,
    setAdvancedMode,
    ast,
    setAst,
  } = useFilters();

  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const t = useT(filterPanelMessages);

  /** Chip rimovibili per tutti i filtri semplici attivi (anche quando "Altri filtri" è chiuso). */
  const activeChips = useMemo(() => {
    if (advancedMode) return [];
    const chips: { key: SimpleFilterKey; label: string; value: string }[] = [];

    for (const f of TEXT_FILTERS) {
      const val = filters[f.key]?.trim();
      if (val) chips.push({ key: f.key, label: t(f.label), value: val });
    }
    for (const f of [...ATTRIBUTE_FILTERS, ...GEO_FILTERS]) {
      const val = filters[f.key]?.trim();
      if (val) {
        const opt = filterOptions[f.options]?.find((o) => opzioneHaId(o, val));
        chips.push({ key: f.key, label: t(f.label), value: opt?.label ?? val });
      }
    }
    for (const r of RANGE_FILTERS) {
      const minVal = filters[r.min]?.trim();
      const maxVal = filters[r.max]?.trim();
      if (minVal) chips.push({ key: r.min, label: `${t(r.label)} ≥`, value: minVal });
      if (maxVal) chips.push({ key: r.max, label: `${t(r.label)} ≤`, value: maxVal });
    }
    return chips;
  }, [advancedMode, filters, filterOptions, t]);

  // Il suggerimento sta accanto all'etichetta, non dentro: un pulsante dentro
  // un <label> attiverebbe anche il campo.
  const labelWithTerm = (htmlFor: string, text: string, className: string, term?: string) =>
    term ? (
      <div className="flex items-center gap-1">
        <label htmlFor={htmlFor} className={className}>
          {text}
        </label>
        <GlossaryTerm id={term} className="mb-1.5" />
      </div>
    ) : (
      <label htmlFor={htmlFor} className={className}>
        {text}
      </label>
    );

  const renderSelect = ({ key, label, options, placeholder = "select", term }: SelectFilter, labelClassName: string) => (
    <div key={key}>
      {labelWithTerm(fieldId(key), t(label), labelClassName, term)}
      <CustomAutocomplete
        id={fieldId(key)}
        value={(filterOptions[options]?.find((o) => opzioneHaId(o, filters[key]))?.id ?? filters[key]).toString()}
        onChange={(value) => setFilter(key, value)}
        options={filterOptions[options]}
        placeholder={t(placeholder)}
      />
    </div>
  );

  const canReset = activeFilterCount > 0 || astConditionCount > 0;

  return (
    <section
      aria-label={t("section")}
      className="bg-bg-card rounded-lg border border-border-base mb-3 transition-colors"
    >
      <div className="p-3 md:p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-2.5">
          <div
            role="group"
            aria-label={t("mode")}
            className="inline-flex bg-bg-subtle p-1 rounded-ui border border-border-base/60"
          >
            <button
              type="button"
              onClick={() => setAdvancedMode(false)}
              className={`${segmentClasses} ${advancedMode ? segmentOffClasses : segmentOnClasses}`}
              aria-pressed={!advancedMode}
            >
              {t("simpleSearch")}
            </button>
            <button
              type="button"
              onClick={() => setAdvancedMode(true)}
              className={`${segmentClasses} ${advancedMode ? segmentOnClasses : segmentOffClasses}`}
              aria-pressed={advancedMode}
              title={t("advancedTitle")}
            >
              {t("advancedSearch")}
              {advancedMode && astConditionCount > 0 && (
                <span className="ml-1.5 inline-flex items-center px-1.5 py-0.5 rounded-full bg-primary/12 text-primary text-xs font-semibold tabular-nums">
                  {astConditionCount}
                </span>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            disabled={!canReset}
            className="inline-flex items-center gap-1.5 min-h-10 px-3 rounded-ui text-sm font-medium text-text-accent hover:text-accent hover:bg-item-hover disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-text-accent transition-colors cursor-pointer"
            title={t("resetTitle")}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("reset")}</span>
            {activeFilterCount > 0 && (
              <span className="tabular-nums text-xs font-semibold">({activeFilterCount})</span>
            )}
          </button>
        </div>

        {/* In modalità avanzata i filtri semplici non vengono applicati: la
            query è interamente descritta dall'AST. */}
        {!advancedMode && (
          <div className="flex flex-col md:flex-row gap-3.5 items-end">
            {TEXT_FILTERS.map(({ key, label, placeholder, icon: Icon, narrow, term }) => (
              <div key={key} className={`flex-1 w-full ${narrow ? "md:max-w-[165px]" : ""}`}>
                {labelWithTerm(fieldId(key), t(label), labelClasses, term)}
                <div className="relative">
                  <Icon
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-accent pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id={fieldId(key)}
                    type="search"
                    className={`${inputClasses} pl-9`}
                    placeholder={t(placeholder)}
                    value={filters[key]}
                    maxLength={200}
                    onChange={(e) => setFilter(key, e.target.value)}
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => setIsFiltersOpen(!isFiltersOpen)}
              className={`${actionButtonClasses} border ${
                isFiltersOpen || advancedFilterCount > 0
                  ? "border-primary bg-primary/8 text-primary hover:bg-primary/14"
                  : "border-border-strong bg-bg-card text-text-main hover:bg-item-hover"
              }`}
              aria-expanded={isFiltersOpen}
              aria-controls="altri-filtri"
            >
              <SlidersHorizontal aria-hidden="true" className="h-4 w-4" />
              <span>{isFiltersOpen ? t("hideMoreFilters") : t("moreFilters")}</span>
              {advancedFilterCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-primary text-on-primary text-xs font-semibold tabular-nums">
                  {advancedFilterCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onRefresh}
              className={`${actionButtonClasses} border border-primary bg-primary text-on-primary hover:bg-primary/90 shadow-xs`}
              title={t("refreshTitle")}
            >
              <RefreshCw
                aria-hidden="true"
                className={`h-4 w-4 ${loading ? "animate-spin motion-reduce:animate-none" : ""}`}
              />
              <span>{t("refresh")}</span>
            </button>
          </div>
        )}

        {/* Barra dei filtri attivi: sempre visibile con reflow pulito */}
        {activeChips.length > 0 && (
          <div className="mt-3.5 pt-3 border-t border-border-base/70 flex flex-wrap items-center gap-2">
            {activeChips.map((chip) => (
              <span
                key={chip.key}
                className="inline-flex items-center gap-1.5 pl-2.5 pr-1 py-1 rounded-full bg-bg-subtle border border-border-base text-xs text-text-main max-w-full"
              >
                <span className="text-text-accent font-medium">{chip.label}:</span>
                <span className="font-semibold truncate max-w-[16rem]">{chip.value}</span>
                <button
                  type="button"
                  onClick={() => setFilter(chip.key, "")}
                  aria-label={`${t("reset")} ${chip.label}: ${chip.value}`}
                  className="inline-flex items-center justify-center h-5 w-5 rounded-full text-text-accent hover:text-accent hover:bg-bg-card transition-colors cursor-pointer"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </span>
            ))}
          </div>
        )}

        {advancedMode && <AdvancedSearchPanel ast={ast} onChange={setAst} options={filterOptions} />}

        {isFiltersOpen && !advancedMode && (
          <div id="altri-filtri" className="bg-bg-main/80 border border-border-base rounded-lg p-4 md:p-5 mt-4 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
              {ATTRIBUTE_FILTERS.map((filter) => renderSelect(filter, smallLabelClasses))}
            </div>

            <fieldset className="border-t border-border-base pt-4">
              <legend className={`${sectionTitleClasses} float-left w-full`}>
                {t("geoFilters")}
              </legend>
              <div className="clear-both grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {GEO_FILTERS.map((filter) => renderSelect(filter, smallLabelClasses))}
              </div>
            </fieldset>

            <fieldset className="border-t border-border-base pt-4">
              <legend className={`${sectionTitleClasses} float-left w-full`}>
                {t("economicData")}
              </legend>
              <div className="clear-both grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                {RANGE_FILTERS.map(({ label, min, max, term }) => (
                  <div key={label}>
                    {labelWithTerm(fieldId(min), t(label), smallLabelClasses, term)}
                    <div className="flex items-center gap-2">
                      <CustomNumberInput
                        id={fieldId(min)}
                        ariaLabel={t("minAria", { label: t(label) })}
                        value={filters[min]}
                        onChange={(value) => setFilter(min, value)}
                        min={0}
                        placeholder={t("min")}
                        className="w-full"
                      />
                      <span className="text-text-accent" aria-hidden="true">–</span>
                      <CustomNumberInput
                        ariaLabel={t("maxAria", { label: t(label) })}
                        value={filters[max]}
                        onChange={(value) => setFilter(max, value)}
                        min={0}
                        placeholder={t("max")}
                        className="w-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </fieldset>
          </div>
        )}
      </div>
    </section>
  );
}
