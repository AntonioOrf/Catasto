import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ChevronDown, ChevronRight, ExternalLink } from "lucide-react";
import type { Fuoco, TipoSegnalazione } from "@catasto/shared";
import { useLanguage, useT } from "../../i18n";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { FUOCHI_PER_VOLTA, useFuochiSoggetto } from "../../hooks/useFuochiSoggetto";
import ArchivioViewerModal from "../catasto/components/ArchivioViewerModal";
import { SchedaFuoco } from "../catasto/components/CatastoRow";
import type { RiferimentoArchivio } from "../catasto/lib/archivio";
import { cifra } from "../catasto/lib/formato";
import { viewerVolume } from "../catasto/lib/viewer-volume";
import SegnalazioneModal from "../segnalazioni/components/SegnalazioneModal";
import { elencoFuochiMessages } from "./ElencoFuochi.messages";
import type { RicercaMappa } from "./lib/ricerca";
import { ricercaDelSoggetto, type OrdineElenco, type Soggetto } from "./lib/soggetto";

interface Props {
  soggetto: Soggetto;
  ricerca: Pick<RicercaMappa, "filtri" | "ast">;
  onIndietro: () => void;
  onConsultazione: () => void;
}

const campo =
  "min-h-10 w-full bg-bg-card border border-border-strong rounded-ui px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary";

/** Le famiglie di un luogo nel pannello della mappa: si leggono senza lasciarla. */
export default function ElencoFuochi({ soggetto, ricerca, onIndietro, onConsultazione }: Props) {
  const t = useT(elencoFuochiMessages);
  const { lang, locale } = useLanguage();
  const [nome, setNome] = useState("");
  const [ordine, setOrdine] = useState<OrdineElenco>("nome");
  const [aperto, setAperto] = useState<number | null>(null);
  const [visore, setVisore] = useState<{ row: Fuoco; riferimento: RiferimentoArchivio } | null>(null);
  const [segnala, setSegnala] = useState<{ row: Fuoco; tipo?: TipoSegnalazione } | null>(null);
  const cercato = useDebouncedValue(nome, 350);
  const livelli = soggetto.livelli;
  const search = useMemo(() => ricercaDelSoggetto(ricerca, livelli ?? {}, cercato, ordine), [ricerca, livelli, cercato, ordine]);
  const e = useFuochiSoggetto(search, aperto, t("failed"));

  // L'elenco prende il posto della scheda: il fuoco della tastiera lo segue.
  const titolo = useRef<HTMLHeadingElement>(null);
  useEffect(() => titolo.current?.focus({ preventScroll: true }), []);

  const fmt = (n: number) => n.toLocaleString(locale);
  const mancano = (e.totale ?? 0) - e.fuochi.length;
  const volume = visore ? viewerVolume(visore.row, visore.riferimento) : null;

  return (
    <section aria-labelledby="mappa-elenco-titolo" data-elenco-fuochi className="flex flex-col gap-4 min-h-screen lg:min-h-0">
      <button
        type="button"
        onClick={onIndietro}
        className="min-h-11 -my-2 self-start inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline underline-offset-[3px]"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        {t("back")}
      </button>

      <div>
        <h2 id="mappa-elenco-titolo" ref={titolo} tabIndex={-1} className="text-2xl font-serif font-semibold text-accent-strong leading-tight outline-none!">
          {soggetto.nome}
        </h2>
        <p role="status" className="text-sm text-text-accent tabular-nums">
          {cercato.trim() && e.totale !== null
            ? t("found", { n: fmt(e.totale), tot: fmt(soggetto.fuochi) })
            : soggetto.fuochi === 1
              ? t("countOne")
              : t("count", { n: fmt(soggetto.fuochi) })}
        </p>
      </div>

      <button
        type="button"
        onClick={onConsultazione}
        className="min-h-11 px-3 inline-flex items-center justify-between gap-2 border border-border-base rounded-ui bg-bg-card text-sm font-semibold text-primary hover:bg-item-hover"
      >
        {t("openSearch")}
        <ExternalLink size={16} aria-hidden="true" />
      </button>

      <div className="flex flex-col gap-2.5">
        {/* Con un nome già nella ricerca della mappa un secondo nome la sostituirebbe. */}
        {!ricerca.filtri.q_persona && (
          <div className="flex flex-col gap-1">
            <label htmlFor="mappa-elenco-nome" className="text-sm font-semibold">
              {t("search")}
            </label>
            <input id="mappa-elenco-nome" type="search" value={nome} onChange={(x) => setNome(x.target.value)} placeholder={t("searchPh")} className={campo} />
          </div>
        )}
        <div className="flex flex-col gap-1">
          <label htmlFor="mappa-elenco-ordine" className="text-sm font-semibold">
            {t("sort")}
          </label>
          <select id="mappa-elenco-ordine" value={ordine} onChange={(x) => setOrdine(x.target.value as OrdineElenco)} className={campo}>
            {(["nome", "imponibile"] as const).map((o) => (
              <option key={o} value={o}>
                {t(`sort_${o}`)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {e.error ? (
        <div role="alert" className="text-sm flex flex-col items-start gap-1">
          <p>{e.error}</p>
          <button type="button" onClick={e.retry} className="min-h-10 text-primary underline">
            {t("retry")}
          </button>
        </div>
      ) : e.loading ? (
        <p className="text-sm text-text-accent">{t("loading")}</p>
      ) : e.fuochi.length === 0 ? (
        <p className="text-sm text-text-accent">{t("empty")}</p>
      ) : (
        <div aria-busy={e.fetching}>
          <div aria-hidden="true" className="flex justify-between gap-3 pb-1.5 pr-1.5 border-b border-border-strong text-xs text-text-accent">
            <span>{t("colName")}</span>
            <span>{t("colTaxable")}</span>
          </div>
          <ul>
            {e.fuochi.map((f) => {
              const eAperto = f.id === aperto;
              const imponibile = cifra(f.imponibile, lang);
              return (
                <li key={f.id} className={`border-b border-border-base ${eAperto ? "bg-item-selected-open" : ""}`}>
                  <button
                    type="button"
                    aria-expanded={eAperto}
                    aria-controls={eAperto ? `mappa-fuoco-${f.id}` : undefined}
                    onClick={() => setAperto(eAperto ? null : f.id)}
                    className="w-full min-h-11 py-2 pr-1.5 grid grid-cols-[1rem_1fr_auto] gap-2 items-start text-left hover:bg-item-hover"
                  >
                    {eAperto ? <ChevronDown size={16} aria-hidden="true" className="mt-0.5" /> : <ChevronRight size={16} aria-hidden="true" className="mt-0.5" />}
                    <span className="min-w-0">
                      <span className="block font-semibold leading-snug break-words">{f.nome}</span>
                      <span className="block text-xs text-text-accent">{f.mestiere || t("noOccupation")}</span>
                    </span>
                    <span className="tabular-nums text-sm">
                      <span className="sr-only">{t("colTaxable")} </span>
                      {imponibile ?? "–"}
                    </span>
                  </button>
                  {eAperto && (
                    <div id={`mappa-fuoco-${f.id}`} className="pb-4">
                      <SchedaFuoco
                        row={f}
                        loadingParenti={e.loadingParenti}
                        parentiData={e.parenti}
                        linkMappa={false}
                        onViewArchivio={(row, riferimento) => setVisore({ row, riferimento })}
                        onSegnala={(row, tipo) => setSegnala({ row, tipo })}
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          {e.altri && (
            <button
              type="button"
              disabled={e.fetching}
              onClick={e.caricaAltri}
              className="mt-3 w-full min-h-11 border border-border-base rounded-ui bg-bg-card text-sm font-semibold hover:bg-item-hover disabled:opacity-50"
            >
              {t("more", { n: fmt(Math.min(FUOCHI_PER_VOLTA, mancano)) })}
            </button>
          )}
        </div>
      )}

      <ArchivioViewerModal
        isOpen={volume !== null}
        onClose={() => setVisore(null)}
        codiceArchivio={volume?.codiceArchivio ?? ""}
        foglio={volume?.foglio ?? ""}
        volume={volume?.volume ?? ""}
        riferimento={visore?.riferimento ?? "campione"}
        nome={visore?.row.nome ?? ""}
        onSegnalaSegnatura={visore ? () => setSegnala({ row: visore.row, tipo: "segnatura" }) : undefined}
      />
      <SegnalazioneModal
        isOpen={segnala !== null}
        onClose={() => setSegnala(null)}
        row={segnala?.row ?? null}
        defaultTipo={segnala?.tipo ?? "dato_errato"}
      />
    </section>
  );
}
