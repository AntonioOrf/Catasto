import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { FirenzeMappa, LuogoMappa } from "@catasto/shared";
import giglio from "../../assets/giglio-fiorentino.svg";
import { useT } from "../../i18n";
import { CONFINI, NOME_QUARTIERE, QUARTIERI, type GonfaloneConDati, type Quartiere } from "./lib/gonfaloni";
import type { Misura } from "./lib/mappa";
import { pannelloFirenzeMessages } from "./PannelloFirenze.messages";

export type IndicatoreFirenze = "imponibile_medio" | "quota_mestiere" | "quota_migrazione" | "ampiezza_media";
const INDICATORI_SCHEDA: IndicatoreFirenze[] = ["imponibile_medio", "quota_mestiere", "quota_migrazione", "ampiezza_media"];

interface Props {
  firenze: FirenzeMappa;
  gonfaloni: GonfaloneConDati[];
  scelto: number | null;
  onScegli: (id: number | null) => void;
  onToscana: () => void;
  onMostraFuochi: (g: GonfaloneConDati) => void;
  colore: (g: GonfaloneConDati) => string;
  coloreQuartiere: Record<Quartiere, string>;
  /** Popoli del contado che le coordinate attuali mettono dentro le mura: non si disegnano. */
  popoliDentro: LuogoMappa[];
  misura: Misura;
  fmt: (n: number, cifre?: number) => string;
  fmtIndicatore: (ind: IndicatoreFirenze, v: number | null) => string;
  nomeIndicatore: (ind: IndicatoreFirenze) => string;
  /** «Colora per» e legenda. */
  children: ReactNode;
}

/** Pannello della città: scheda del gonfalone scelto ed elenco per quartiere, lo stesso delle zone sulla mappa. */
export default function PannelloFirenze(p: Props) {
  const t = useT(pannelloFirenzeMessages);
  const { firenze, gonfaloni, fmt } = p;
  const { chiave, unita, conta } = p.misura;
  const massimo = Math.max(1, ...gonfaloni.map((g) => g[chiave]));
  const g = gonfaloni.find((x) => x.id === p.scelto) ?? null;
  const posto = useMemo(() => (g ? 1 + gonfaloni.filter((x) => x[chiave] > g[chiave]).length : 0), [g, gonfaloni, chiave]);
  // Dal fondo dell'elenco la scheda sarebbe fuori vista.
  const scheda = useRef<HTMLElement>(null);
  useEffect(() => {
    if (p.scelto !== null) scheda.current?.scrollIntoView?.({ block: "nearest" });
  }, [p.scelto]);
  const pallino = (colore: string) => <span aria-hidden="true" className="inline-block w-3 h-3 flex-shrink-0" style={{ background: colore }} />;
  const perSerie = g && (chiave === "bocche" ? g.bocche_per_serie : g.per_serie);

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
          <img src={giglio} alt="" className="h-14 w-auto" />
          <div>
            <h2 className="text-2xl font-serif font-semibold text-accent-strong leading-tight">Firenze</h2>
            <p className="text-sm text-text-accent tabular-nums">{t("summary", { quanti: conta(firenze[chiave]) })}</p>
          </div>
        </div>
      </div>

      <section ref={scheda} className="scroll-m-5 flex flex-col gap-2.5 bg-bg-card border border-border-base rounded-lg p-3.5" aria-live="polite" aria-label={t("selected")}>
        {g ? (
          <>
            <div>
              <p className="text-2xl font-serif font-semibold leading-tight">{g.nome}</p>
              <p className="flex items-center gap-2 text-sm text-text-accent">
                {pallino(p.coloreQuartiere[g.quartiere])}
                {t("quarterOf", { quartiere: NOME_QUARTIERE[g.quartiere] })}
              </p>
            </div>
            <p className="tabular-nums">
              <span className="text-2xl font-semibold">{fmt(g[chiave])}</span>{" "}
              {t("share", { unita, pct: fmt(firenze[chiave] ? (g[chiave] / firenze[chiave]) * 100 : 0, 1), posto: fmt(posto) })}
            </p>
            <dl className="grid grid-cols-3 border-y border-border-base py-2 text-sm">
              {(["1427", "1428-29", "1429-30"] as const).map((anno, i) => (
                <div key={anno}>
                  <dt className="text-text-accent">{anno}</dt>
                  <dd className="font-semibold tabular-nums">{fmt(perSerie?.[i] ?? 0)}</dd>
                </div>
              ))}
            </dl>
            <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm">
              {INDICATORI_SCHEDA.map((ind) => (
                <div key={ind} className="contents">
                  <dt className="text-text-accent">{p.nomeIndicatore(ind)}</dt>
                  <dd className="tabular-nums text-right">{p.fmtIndicatore(ind, g[ind])}</dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              data-mostra-fuochi
              disabled={g.fuochi === 0}
              onClick={() => p.onMostraFuochi(g)}
              className="min-h-11 px-4 inline-flex items-center justify-between gap-2 rounded-ui bg-primary text-on-primary font-semibold hover:bg-primary/90 disabled:opacity-40"
            >
              {t("seeHouseholds", { n: fmt(g.fuochi) })}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </>
        ) : (
          <p className="text-sm">{t(CONFINI.size > 0 ? "hint" : "hintNoBorders")}</p>
        )}
      </section>

      {p.children}

      <nav aria-label={t("list")} className="flex flex-col gap-4">
        {QUARTIERI.map((q) => {
          const suoi = gonfaloni.filter((x) => x.quartiere === q);
          return (
            <div key={q}>
              <h3 className="flex items-center gap-2 font-semibold border-b border-border-base pb-1">
                {pallino(p.coloreQuartiere[q])}
                <span className="flex-1">{NOME_QUARTIERE[q]}</span>
                <span className="tabular-nums">{fmt(suoi.reduce((s, x) => s + x[chiave], 0))}</span>
              </h3>
              <ul>
                {suoi.map((x) => (
                  <li key={x.id}>
                    <button
                      type="button"
                      aria-pressed={x.id === p.scelto}
                      onClick={() => p.onScegli(x.id === p.scelto ? null : x.id)}
                      className="w-full min-h-11 lg:min-h-8 grid grid-cols-[6.5rem_1fr_3.25rem] items-center gap-2 px-1.5 text-sm text-left rounded-ui hover:bg-item-hover aria-pressed:bg-item-selected aria-pressed:text-text-inverted aria-pressed:font-semibold"
                    >
                      <span>{x.nome}</span>
                      <span aria-hidden="true" className="h-2">
                        <span className="block h-full" style={{ width: `${(100 * x[chiave]) / massimo}%`, background: x.id === p.scelto ? "currentColor" : p.colore(x) }} />
                      </span>
                      <span className="tabular-nums text-right">{fmt(x[chiave])}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="flex flex-col gap-2 text-xs text-text-accent border-t border-border-base pt-3">
        {firenze.senza_gonfalone > 0 && (
          <p>{t(firenze.senza_gonfalone === 1 ? "withoutOne" : "without", { n: fmt(firenze.senza_gonfalone) })}</p>
        )}
        {p.popoliDentro.length > 0 && (
          <details>
            <summary className="cursor-pointer">{t("outside", { n: fmt(p.popoliDentro.length), quanti: conta(p.popoliDentro.reduce((s, l) => s + l[chiave], 0)) })}</summary>
            <ul className="mt-1 pl-4 list-disc">
              {p.popoliDentro.map((l) => (
                <li key={l.id}>
                  {l.nome} ({fmt(l[chiave])})
                </li>
              ))}
            </ul>
          </details>
        )}
        {CONFINI.size > 0 && (
          <p>
            {t("borders")}{" "}
            <a
              href="https://cds.library.brown.edu/projects/catasto/newsearch/1420-50_map.html"
              target="_blank"
              rel="noreferrer"
              className="text-primary underline"
            >
              {t("source")}
            </a>
          </p>
        )}
      </div>
    </>
  );
}
