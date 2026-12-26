import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { LuogoMappa } from "@catasto/shared";
import { useT } from "../../i18n";
import type { IndicatoreFirenze } from "./PannelloFirenze";
import { CITTA } from "./lib/citta";
import type { Misura } from "./lib/mappa";
import { CITTA_A_LUOGHI, nonRegistrata, type CittaALuoghi, type ZonaConDati } from "./lib/zone";
import { pannelloZoneMessages } from "./PannelloZone.messages";

const INDICATORI_SCHEDA: IndicatoreFirenze[] = ["imponibile_medio", "quota_mestiere", "quota_migrazione", "ampiezza_media"];

interface Props {
  citta: CittaALuoghi;
  /** Totale della città nella misura scelta, compreso chi è senza zona. */
  totale: number;
  senzaZona: number;
  zone: ZonaConDati[];
  /** Luoghi del contado che non si disegnano perché cadono sulla città. */
  contado: LuogoMappa[];
  scelta: number | null;
  onScegli: (id: number | null) => void;
  onApriLuogo: (id: number) => void;
  onToscana: () => void;
  onMostraFuochi: () => void;
  colore: (z: ZonaConDati) => string;
  /** Colore di ogni zona, qualunque sia l'indicatore. */
  coloreZona: Record<number, string>;
  misura: Misura;
  fmt: (n: number, cifre?: number) => string;
  fmtIndicatore: (ind: IndicatoreFirenze, v: number | null) => string;
  nomeIndicatore: (ind: IndicatoreFirenze) => string;
  /** «Colora per» e legenda. */
  children: ReactNode;
}

/** Pannello di una città le cui zone sono luoghi del database: zona scelta, elenco e note sui confini. */
export default function PannelloZone(p: Props) {
  const t = useT(pannelloZoneMessages);
  const { citta, zone, fmt } = p;
  const { chiave, unita, conta } = p.misura;
  const { tipo } = CITTA_A_LUOGHI[citta];
  const { nome, simbolo } = CITTA[citta];
  const massimo = Math.max(1, ...zone.map((z) => z[chiave]));
  const z = zone.find((x) => x.id === p.scelta) ?? null;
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
          <img src={simbolo} alt="" className="h-14 w-auto" />
          <div>
            <h2 className="text-2xl font-serif font-semibold text-accent-strong leading-tight">{nome}</h2>
            <p className="text-sm text-text-accent tabular-nums">{t(`summary_${citta}`, { quanti: conta(p.totale) })}</p>
          </div>
        </div>
      </div>

      <section className="flex flex-col gap-2.5 bg-bg-card border border-border-base rounded-lg p-3.5" aria-live="polite" aria-label={t(`selected_${tipo}`)}>
        {z ? (
          <>
            <p ref={titoloScheda} className="scroll-m-9 flex items-center gap-2 text-2xl font-serif font-semibold leading-tight">
              <span aria-hidden="true" className="inline-block w-3 h-3 flex-shrink-0" style={{ background: p.coloreZona[z.id] }} />
              {z.nome}
            </p>
            {nonRegistrata(z) ? (
              <p className="text-sm">{t("notRecordedNote")}</p>
            ) : (
              <>
                <p className="tabular-nums">
                  <span className="text-2xl font-semibold">{fmt(z[chiave])}</span>{" "}
                  {t("share", { unita, pct: fmt(p.totale ? (z[chiave] / p.totale) * 100 : 0, 1) })}
                </p>
                <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm">
                  {INDICATORI_SCHEDA.map((ind) => (
                    <div key={ind} className="contents">
                      <dt className="text-text-accent">{p.nomeIndicatore(ind)}</dt>
                      <dd className="tabular-nums text-right">{p.fmtIndicatore(ind, z[ind])}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  type="button"
                  data-mostra-fuochi
                  disabled={!z.filtro}
                  onClick={p.onMostraFuochi}
                  className="min-h-11 px-4 inline-flex items-center justify-between gap-2 rounded-ui bg-primary text-on-primary font-semibold hover:bg-primary/90 disabled:opacity-40"
                >
                  {t("seeHouseholds", { n: fmt(z.fuochi) })}
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </>
            )}
          </>
        ) : (
          <p className="text-sm">{t(`hint_${tipo}`)}</p>
        )}
      </section>

      {p.children}

      <nav aria-label={t(`list_${tipo}`)}>
        <h3 className="font-semibold border-b border-border-base pb-1">{t(`list_${tipo}`)}</h3>
        <ul>
          {zone.map((x) => (
            <li key={x.id}>
              <button
                type="button"
                aria-pressed={x.id === p.scelta}
                onClick={() => p.onScegli(x.id === p.scelta ? null : x.id)}
                className="w-full min-h-11 lg:min-h-8 grid grid-cols-[9rem_1fr_auto] items-center gap-2 px-1.5 text-sm text-left rounded-ui hover:bg-item-hover aria-pressed:bg-item-selected aria-pressed:text-text-inverted aria-pressed:font-semibold"
              >
                <span>{x.nome}</span>
                <span aria-hidden="true" className="h-2">
                  <span className="block h-full" style={{ width: `${(100 * x[chiave]) / massimo}%`, background: x.id === p.scelta ? "currentColor" : p.colore(x) }} />
                </span>
                <span className="tabular-nums text-right min-w-12">{nonRegistrata(x) ? t("notRecorded") : fmt(x[chiave])}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {p.senzaZona > 0 && (
        <section aria-label={t("without")} className="flex flex-col gap-1">
          <h3 className="flex font-semibold border-b border-border-base pb-1">
            <span className="flex-1">{t("without")}</span>
            <span className="tabular-nums">{fmt(p.senzaZona)}</span>
          </h3>
          <p className="text-xs text-text-accent">{t("withoutNote")}</p>
        </section>
      )}

      <div className="flex flex-col gap-2 text-xs text-text-accent border-t border-border-base pt-3">
        {p.contado.length > 0 && (
          <details>
            <summary className="cursor-pointer">
              {t("outside", { n: fmt(p.contado.length), quanti: conta(p.contado.reduce((s, l) => s + l[chiave], 0)) })}
            </summary>
            <ul className="mt-1">
              {p.contado.map((l) => (
                <li key={l.id}>
                  <button type="button" onClick={() => p.onApriLuogo(l.id)} className="w-full min-h-11 lg:min-h-7 px-1.5 text-left rounded-ui hover:bg-item-hover">
                    {l.nome} ({fmt(l[chiave])})
                  </button>
                </li>
              ))}
            </ul>
          </details>
        )}
        <p>{t(`borders_${citta}`)}</p>
        <p>{t(`source_${citta}`)}</p>
      </div>
    </>
  );
}
