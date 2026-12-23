import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import grifone from "../../assets/grifone-volterrano.svg";
import { useT } from "../../i18n";
import type { IndicatoreFirenze } from "./PannelloFirenze";
import type { ContradaConDati } from "./lib/volterra";
import { pannelloVolterraMessages } from "./PannelloVolterra.messages";

const INDICATORI_SCHEDA: IndicatoreFirenze[] = ["imponibile_medio", "quota_mestiere", "quota_migrazione", "ampiezza_media"];

interface Props {
  /** Fuochi della città, compresi quelli senza contrada. */
  fuochi: number;
  senzaContrada: number;
  contrade: ContradaConDati[];
  scelta: number | null;
  onScegli: (id: number | null) => void;
  onToscana: () => void;
  onMostraFuochi: () => void;
  colore: (c: ContradaConDati) => string;
  /** Colore di ogni contrada, qualunque sia l'indicatore. */
  coloreContrada: Record<number, string>;
  fmt: (n: number, cifre?: number) => string;
  fmtIndicatore: (ind: IndicatoreFirenze, v: number | null) => string;
  nomeIndicatore: (ind: IndicatoreFirenze) => string;
  /** «Colora per» e legenda. */
  children: ReactNode;
}

/** Pannello di Volterra: contrada scelta, le otto contrade e i fuochi senza contrada. */
export default function PannelloVolterra(p: Props) {
  const t = useT(pannelloVolterraMessages);
  const { contrade, fmt } = p;
  const massimo = Math.max(1, ...contrade.map((c) => c.fuochi));
  const c = contrade.find((x) => x.id === p.scelta) ?? null;
  // Dal fondo dell'elenco la scheda sarebbe fuori vista.
  const titoloScheda = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (p.scelta !== null) titoloScheda.current?.scrollIntoView?.({ block: "nearest" });
  }, [p.scelta]);

  return (
    <>
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={p.onToscana}
          className="min-h-11 -my-2 self-start inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-[3px]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {t("back")}
        </button>
        <div className="flex items-center gap-3">
          <img src={grifone} alt="" className="h-14 w-auto" />
          <div>
            <h2 className="text-2xl font-serif font-semibold text-accent-strong leading-tight">Volterra</h2>
            <p className="text-sm text-text-accent tabular-nums">{t("summary", { fuochi: fmt(p.fuochi) })}</p>
          </div>
        </div>
      </div>

      <section className="flex flex-col gap-2.5 bg-bg-card border border-border-base rounded-lg p-3.5" aria-live="polite" aria-label={t("selected")}>
        {c ? (
          <>
            <p ref={titoloScheda} className="scroll-m-9 flex items-center gap-2 text-2xl font-serif font-semibold leading-tight">
              <span aria-hidden="true" className="inline-block w-3 h-3 flex-shrink-0" style={{ background: p.coloreContrada[c.id] }} />
              {c.nome}
            </p>
            <p className="tabular-nums">
              <span className="text-2xl font-semibold">{fmt(c.fuochi)}</span>{" "}
              {t("share", { pct: fmt(p.fuochi ? (c.fuochi / p.fuochi) * 100 : 0, 1) })}
            </p>
            <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm">
              {INDICATORI_SCHEDA.map((ind) => (
                <div key={ind} className="contents">
                  <dt className="text-text-accent">{p.nomeIndicatore(ind)}</dt>
                  <dd className="tabular-nums text-right">{p.fmtIndicatore(ind, c[ind])}</dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              data-mostra-fuochi
              disabled={!c.filtro}
              onClick={p.onMostraFuochi}
              className="min-h-11 px-4 inline-flex items-center justify-between gap-2 rounded-ui bg-primary text-on-primary font-semibold hover:bg-primary/90 disabled:opacity-40"
            >
              {t("seeHouseholds", { n: fmt(c.fuochi) })}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </>
        ) : (
          <p className="text-sm">{t("hint")}</p>
        )}
      </section>

      {p.children}

      <nav aria-label={t("list")}>
        <h3 className="font-semibold border-b border-border-base pb-1">{t("list")}</h3>
        <ul>
          {contrade.map((x) => (
            <li key={x.id}>
              <button
                type="button"
                aria-pressed={x.id === p.scelta}
                onClick={() => p.onScegli(x.id === p.scelta ? null : x.id)}
                className="w-full min-h-11 lg:min-h-8 grid grid-cols-[9rem_1fr_3rem] items-center gap-2 px-1.5 text-sm text-left rounded-ui hover:bg-item-hover aria-pressed:bg-item-selected aria-pressed:text-text-inverted aria-pressed:font-semibold"
              >
                <span>{x.nome}</span>
                <span aria-hidden="true" className="h-2">
                  <span className="block h-full" style={{ width: `${(100 * x.fuochi) / massimo}%`, background: x.id === p.scelta ? "currentColor" : p.colore(x) }} />
                </span>
                <span className="tabular-nums text-right">{fmt(x.fuochi)}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {p.senzaContrada > 0 && (
        <section aria-label={t("without")} className="flex flex-col gap-1">
          <h3 className="flex font-semibold border-b border-border-base pb-1">
            <span className="flex-1">{t("without")}</span>
            <span className="tabular-nums">{fmt(p.senzaContrada)}</span>
          </h3>
          <p className="text-xs text-text-accent">{t("withoutNote")}</p>
        </section>
      )}

      <div className="flex flex-col gap-2 text-xs text-text-accent border-t border-border-base pt-3">
        <p>{t("borders")}</p>
        <p>{t("source")}</p>
      </div>
    </>
  );
}
