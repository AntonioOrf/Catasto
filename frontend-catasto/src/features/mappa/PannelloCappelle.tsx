import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { CittaPerQuartiereMappa, LuogoMappa } from "@catasto/shared";
import { useT } from "../../i18n";
import type { IndicatoreFirenze } from "./PannelloFirenze";
import { CITTA_A_CAPPELLE, fuoriMura, quartiereDelLuogo, type CittaACappelle, type QuartiereConDati } from "./lib/cappelle";
import { CITTA } from "./lib/citta";
import type { Misura } from "./lib/mappa";
import { pannelloCappelleMessages } from "./PannelloCappelle.messages";

const INDICATORI_SCHEDA: IndicatoreFirenze[] = ["imponibile_medio", "quota_mestiere", "quota_migrazione", "ampiezza_media"];

interface Props {
  citta: CittaACappelle;
  mappa: CittaPerQuartiereMappa;
  quartieri: QuartiereConDati[];
  /** Tutti i luoghi della città con fuochi nella ricerca. */
  luoghi: LuogoMappa[];
  scelto: number | null;
  onScegli: (id: number | null) => void;
  /** Cappella aperta per ultima, o arrivata dall'URL. */
  cappella: number | null;
  onToscana: () => void;
  onMostraFuochi: () => void;
  onMostraCappella: (l: LuogoMappa) => void;
  colore: (q: QuartiereConDati) => string;
  /** Colore di ogni quartiere, qualunque sia l'indicatore. */
  coloreQuartiere: Record<number, string>;
  misura: Misura;
  fmt: (n: number, cifre?: number) => string;
  fmtIndicatore: (ind: IndicatoreFirenze, v: number | null) => string;
  nomeIndicatore: (ind: IndicatoreFirenze) => string;
  /** «Colora per» e legenda. */
  children: ReactNode;
}

/** Pannello di Pisa e di Pistoia: quartiere scelto con le sue cappelle, i quattro quartieri e, a parte, le cappelle fuori dalle mura. */
export default function PannelloCappelle(p: Props) {
  const t = useT(pannelloCappelleMessages);
  const { citta, mappa, quartieri, fmt } = p;
  const { chiave, unita, conta } = p.misura;
  const { nome, simbolo } = CITTA[citta];
  // Le parole «dentro le mura» servono solo dove qualche cappella sta fuori.
  const tutteDentro = CITTA_A_CAPPELLE[citta].fuoriMura.length === 0;
  const massimo = Math.max(1, ...quartieri.map((q) => q[chiave]));
  const q = quartieri.find((x) => x.id === p.scelto) ?? null;
  const fuori = p.luoghi.filter((l) => fuoriMura(l.id));
  const senza = p.luoghi.filter((l) => quartiereDelLuogo(l.id) === null);
  // Dal fondo dell'elenco la scheda sarebbe fuori vista: basta il titolo, con le cappelle è più alta del pannello.
  const titoloScheda = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (p.scelto !== null) titoloScheda.current?.scrollIntoView?.({ block: "nearest" });
  }, [p.scelto]);
  const pallino = (colore: string) => <span aria-hidden="true" className="inline-block w-3 h-3 flex-shrink-0" style={{ background: colore }} />;

  const elenco = (luoghi: LuogoMappa[], conQuartiere = false) => (
    <ul>
      {luoghi.map((l) => {
        const quartiere = conQuartiere ? quartiereDelLuogo(l.id) : null;
        return (
          <li key={l.id}>
            <button
              type="button"
              // Senza filtri che la isolino non c'è un elenco da aprire.
              disabled={!l.filtro}
              aria-current={l.id === p.cappella || undefined}
              data-mostra-fuochi={l.id === p.cappella ? "" : undefined}
              onClick={() => p.onMostraCappella(l)}
              className="w-full min-h-11 lg:min-h-8 flex items-center gap-2 px-1.5 text-sm text-left rounded-ui enabled:hover:bg-item-hover aria-[current]:font-semibold aria-[current]:bg-item-hover"
            >
              <span className="flex-1 min-w-0">
                {l.nome}
                {quartiere && <span className="block text-xs text-text-accent">{quartiere.nome}</span>}
              </span>
              <span className="tabular-nums">{fmt(l[chiave])}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
  const titolo = (testo: string, totale: number) => (
    <h3 className="flex font-semibold border-b border-border-base pb-1">
      <span className="flex-1">{testo}</span>
      <span className="tabular-nums">{fmt(totale)}</span>
    </h3>
  );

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
            <p className="text-sm text-text-accent tabular-nums">{t("summary", { quanti: conta(mappa[chiave]) })}</p>
          </div>
        </div>
      </div>

      <section className="flex flex-col gap-2.5 bg-bg-card border border-border-base rounded-lg p-3.5" aria-live="polite" aria-label={t("selected")}>
        {q ? (
          <>
            <p ref={titoloScheda} className="scroll-m-9 flex items-center gap-2 text-2xl font-serif font-semibold leading-tight">
              {pallino(p.coloreQuartiere[q.id])}
              {q.nome}
            </p>
            <p className="tabular-nums">
              <span className="text-2xl font-semibold">{fmt(q[chiave])}</span>{" "}
              {t(tutteDentro ? "share" : "inside", { unita, pct: fmt(mappa[chiave] ? (q[chiave] / mappa[chiave]) * 100 : 0, 1) })}
            </p>
            <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-sm">
              {INDICATORI_SCHEDA.map((ind) => (
                <div key={ind} className="contents">
                  <dt className="text-text-accent">{p.nomeIndicatore(ind)}</dt>
                  <dd className="tabular-nums text-right">{p.fmtIndicatore(ind, q[ind])}</dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              data-mostra-fuochi={p.cappella === null ? "" : undefined}
              disabled={q.fuochi + q.fuochi_fuori === 0}
              onClick={p.onMostraFuochi}
              className="min-h-11 px-4 inline-flex items-center justify-between gap-2 rounded-ui bg-primary text-on-primary font-semibold hover:bg-primary/90 disabled:opacity-40"
            >
              {t("seeHouseholds", { n: fmt(q.fuochi + q.fuochi_fuori) })}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            {q.fuochi_fuori > 0 && <p className="text-xs text-text-accent">{t("withOutside", { n: fmt(q.fuochi_fuori) })}</p>}
            {q.cappelle.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold border-b border-border-base pb-1">{t(tutteDentro ? "allChapels" : "chapels")}</h3>
                {elenco(q.cappelle)}
              </div>
            )}
          </>
        ) : (
          <p className="text-sm">{t("hint")}</p>
        )}
      </section>

      {p.children}

      <nav aria-label={t(tutteDentro ? "listAll" : "list")}>
        <h3 className="font-semibold border-b border-border-base pb-1">{t(tutteDentro ? "listAll" : "list")}</h3>
        <ul>
          {quartieri.map((x) => (
            <li key={x.id}>
              <button
                type="button"
                aria-pressed={x.id === p.scelto}
                onClick={() => p.onScegli(x.id === p.scelto ? null : x.id)}
                className="w-full min-h-11 lg:min-h-8 grid grid-cols-[8.5rem_1fr_3rem] items-center gap-2 px-1.5 text-sm text-left rounded-ui hover:bg-item-hover aria-pressed:bg-item-selected aria-pressed:text-text-inverted aria-pressed:font-semibold"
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
      </nav>

      {fuori.length > 0 && (
        <section aria-label={t("outside")} className="flex flex-col gap-1">
          {titolo(t("outside"), chiave === "bocche" ? mappa.bocche_fuori_mura : mappa.fuori_mura)}
          {elenco(fuori, true)}
          <p className="text-xs text-text-accent">{t("outsideNote")}</p>
        </section>
      )}
      {senza.length > 0 && (
        <section aria-label={t("without")}>
          {titolo(t("without"), chiave === "bocche" ? mappa.bocche_senza_quartiere : mappa.senza_quartiere)}
          {elenco(senza)}
        </section>
      )}

      <div className="flex flex-col gap-2 text-xs text-text-accent border-t border-border-base pt-3">
        <p>{t(`borders_${citta}`)}</p>
        <p>{t(`source_${citta}`)}</p>
      </div>
    </>
  );
}
