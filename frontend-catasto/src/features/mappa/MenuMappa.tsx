import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLanguage, useT } from "../../i18n";
import { elencoFuochiMessages } from "./ElencoFuochi.messages";
import type { Soggetto } from "./lib/soggetto";

interface Props {
  soggetto: Soggetto;
  /** Punto del clic, in pixel dentro il riquadro della mappa. */
  punto: { x: number; y: number };
  onChiudi: () => void;
  onMostra: () => void;
  onConsultazione: () => void;
  onScheda: () => void;
}

const MARGINE = 8;

/** Menu del clic destro (o della pressione lunga) su un luogo della mappa. */
export default function MenuMappa({ soggetto, punto, onChiudi, onMostra, onConsultazione, onScheda }: Props) {
  const t = useT(elencoFuochiMessages);
  const { locale } = useLanguage();
  const riquadro = useRef<HTMLDivElement>(null);
  const [posto, setPosto] = useState({ left: punto.x, top: punto.y });

  // Vicino ai bordi il menu rientra nella mappa.
  useLayoutEffect(() => {
    const el = riquadro.current;
    const mappa = el?.offsetParent;
    if (!el || !mappa) return;
    setPosto({
      left: Math.max(MARGINE, Math.min(punto.x, mappa.clientWidth - el.offsetWidth - MARGINE)),
      top: Math.max(MARGINE, Math.min(punto.y, mappa.clientHeight - el.offsetHeight - MARGINE)),
    });
  }, [punto]);

  // Con Esc la tastiera torna dov'era prima del menu.
  const prima = useRef(document.activeElement as HTMLElement | null);
  useEffect(() => {
    riquadro.current?.focus({ preventScroll: true });
  }, [soggetto]);

  useEffect(() => {
    const fuori = (e: PointerEvent) => {
      if (!riquadro.current?.contains(e.target as Node)) onChiudi();
    };
    document.addEventListener("pointerdown", fuori, true);
    return () => document.removeEventListener("pointerdown", fuori, true);
  }, [onChiudi]);

  const tasti = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" || e.key === "Tab") {
      prima.current?.focus({ preventScroll: true });
      return onChiudi();
    }
    const passo = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!passo) return;
    e.preventDefault();
    const voci = [...(riquadro.current?.querySelectorAll("button") ?? [])];
    const ora = voci.indexOf(document.activeElement as HTMLButtonElement);
    voci[ora < 0 && passo < 0 ? voci.length - 1 : (ora + passo + voci.length) % voci.length]?.focus();
  };

  const voci = soggetto.livelli
    ? [
        { testo: t("showHere"), azione: onMostra },
        { testo: t("openSearch"), azione: onConsultazione },
      ]
    : [{ testo: t("openCard"), azione: onScheda }];

  return (
    <div
      ref={riquadro}
      tabIndex={-1}
      style={posto}
      onKeyDown={tasti}
      onContextMenu={(e) => e.preventDefault()}
      className="absolute z-[600] w-60 bg-bg-card border border-border-strong rounded-lg shadow-lg text-text-main outline-none!"
    >
      <div className="px-3 pt-2.5 pb-2 border-b border-border-base">
        <p className="font-semibold leading-snug">{soggetto.nome}</p>
        <p className="text-sm text-text-accent tabular-nums">
          {soggetto.fuochi === 1 ? t("countOne") : t("count", { n: soggetto.fuochi.toLocaleString(locale) })}
        </p>
      </div>
      <div role="menu" aria-label={t("menu", { nome: soggetto.nome })} className="py-1">
        {voci.map(({ testo, azione }) => (
          <button key={testo} type="button" role="menuitem" onClick={azione} className="w-full min-h-11 lg:min-h-9 px-3 text-left text-sm hover:bg-item-hover focus-visible:bg-item-hover">
            {testo}
          </button>
        ))}
      </div>
    </div>
  );
}
