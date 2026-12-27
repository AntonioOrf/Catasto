import { useRef, type KeyboardEvent } from "react";
import { tabIds } from "./tab-ids";

export interface TabDef<K extends string> {
  key: K;
  label: string;
  /** Numero sopra il nome: con questo le schede si dividono la larghezza in parti uguali. */
  conto?: number;
}

interface TabsProps<K extends string> {
  idPrefix: string;
  label: string;
  tabs: readonly TabDef<K>[];
  selected: K;
  onSelect: (key: K) => void;
}


/**
 * Schede ARIA (pattern "tabs" con attivazione automatica): una sola scheda
 * nell'ordine di tabulazione, frecce, Home e Fine per spostarsi.
 */
export default function Tabs<K extends string>({ idPrefix, label, tabs, selected, onSelect }: TabsProps<K>) {
  const refs = useRef<Partial<Record<K, HTMLButtonElement | null>>>({});

  const onKeyDown = (e: KeyboardEvent) => {
    const index = tabs.findIndex((t) => t.key === selected);
    const next =
      e.key === "ArrowRight" ? (index + 1) % tabs.length
      : e.key === "ArrowLeft" ? (index - 1 + tabs.length) % tabs.length
      : e.key === "Home" ? 0
      : e.key === "End" ? tabs.length - 1
      : null;
    if (next === null) return;
    e.preventDefault();
    onSelect(tabs[next].key);
    refs.current[tabs[next].key]?.focus();
  };

  const conConti = tabs.some((t) => t.conto !== undefined);

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className={conConti ? "flex" : "flex flex-wrap gap-x-1"}>
      {tabs.map(({ key, label: tabLabel, conto }) => {
        const active = key === selected;
        const ids = tabIds(idPrefix, key);
        return (
          <button
            key={key}
            ref={(el) => {
              refs.current[key] = el;
            }}
            type="button"
            role="tab"
            id={ids.tab}
            aria-selected={active}
            aria-controls={ids.panel}
            tabIndex={active ? 0 : -1}
            onClick={() => onSelect(key)}
            className={`-mb-px border-b-2 font-semibold small-caps ${
              conConti ? "flex-auto min-h-14 px-1.5 flex flex-col-reverse items-center justify-center text-xs whitespace-nowrap" : "min-h-11 px-4 text-sm"
            } transition-colors cursor-pointer ${
              active
                ? "border-primary text-primary"
                : "border-transparent text-text-accent hover:text-text-main hover:border-border-strong/50"
            }`}
          >
            {tabLabel}
            {conConti && <span className="text-lg leading-6 tabular-nums"> {conto ?? "–"}</span>}
          </button>
        );
      })}
    </div>
  );
}
