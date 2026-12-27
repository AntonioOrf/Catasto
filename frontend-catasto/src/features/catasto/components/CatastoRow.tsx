import React, { forwardRef } from "react";
import { Link } from "react-router-dom";
import { BookOpen, ChevronDown, ChevronRight, Flag, MapPin, Pencil } from "lucide-react";
import { SELECTION_MAX_FUOCHI, type Fuoco, type Parenti, type TipoSegnalazione } from "@catasto/shared";
import type { RiferimentoArchivio } from "../lib/archivio";
import { parseSegnaturaPortata } from "../lib/segnatura";
import { cifra, eta, nonIndicato, piviereEPopolo } from "../lib/formato";
import { useLanguage, useT } from "../../../i18n";
import { catastoRowMessages } from "./CatastoRow.messages";
import { useOptionalCompare } from "../../compare/compare-context";
import { urlLuogo } from "../../mappa/lib/ricerca";
import GlossaryTerm from "../../glossary/GlossaryTerm";
import ModificaFuoco from "../../admin/components/ModificaFuoco";
import { compareMessages } from "../../compare/compare.messages";

export interface CatastoRowProps {
  row: Fuoco;
  expanded: boolean;
  onRowClick: (id: number) => void;
  loadingParenti: boolean;
  parentiData: Parenti[];
  /** Apre il visore sul volume del campione o, se digitalizzato, della portata. */
  onViewArchivio?: (row: Fuoco, riferimento: RiferimentoArchivio) => void;
  onSegnala?: (row: Fuoco, tipo?: TipoSegnalazione) => void;
  /** Dentro la mappa il link «Luogo sulla mappa» non serve. */
  linkMappa?: boolean;
}

const smallCapsLabel = "small-caps text-text-accent";
const missing = "italic text-text-accent";

/** Esegue `action` senza propagare il click alla riga, che altrimenti si espanderebbe. */
const stop = (action: () => void) => (e: React.MouseEvent) => {
  e.stopPropagation();
  action();
};

/** Id del dettaglio espanso, per aria-controls. */
const detailsId = (id: number) => `fuoco-dettagli-${id}`;

/**
 * Unico controllo da tastiera per aprire e chiudere la scheda: la riga resta
 * non-focalizzabile per evitare interattivi annidati.
 */
const ExpandButton = ({ row, expanded, onRowClick }: Pick<CatastoRowProps, "row" | "expanded" | "onRowClick">) => {
  const t = useT(catastoRowMessages);
  const label = t(expanded ? "collapseDetails" : "expandDetails", { nome: row.nome });
  return (
    <button
      type="button"
      onClick={stop(() => onRowClick(row.id))}
      aria-expanded={expanded}
      aria-controls={expanded ? detailsId(row.id) : undefined}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center min-h-10 min-w-10 rounded-ui transition-colors cursor-pointer ${
        expanded
          ? "bg-primary/12 text-primary"
          : "text-text-accent hover:text-primary hover:bg-item-hover"
      }`}
    >
      {expanded ? <ChevronDown className="h-5 w-5" aria-hidden="true" /> : <ChevronRight className="h-5 w-5" aria-hidden="true" />}
    </button>
  );
};

export const CompareCheckbox = ({ row, withLabel = false }: { row: Fuoco; withLabel?: boolean }) => {
  const compare = useOptionalCompare();
  const t = useT(compareMessages);
  if (!compare) return null;
  const checked = compare.isSelected(row.id);
  const disabled = !checked && compare.full;
  return (
    <label
      onClick={(e) => e.stopPropagation()}
      title={disabled ? t("full", { max: SELECTION_MAX_FUOCHI }) : undefined}
      className={`inline-flex items-center justify-center gap-1.5 min-h-8 min-w-8 text-xs font-medium ${
        disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
      } ${checked ? "text-primary" : "text-text-accent"}`}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={() => compare.toggle(row)}
        aria-label={t("checkboxAria", { nome: row.nome })}
        className="h-4 w-4 m-0 rounded-sm"
      />
      {withLabel && <span aria-hidden="true">{t("checkbox")}</span>}
    </label>
  );
};

/** Link alla carta: badge tattile d'archivio con l'icona del libro; testo semplice se non digitalizzato. */
const CartaLink = ({
  text,
  ariaLabel,
  title,
  onOpen,
}: {
  text: string;
  ariaLabel: string;
  title?: string;
  onOpen?: () => void;
}) => {
  if (!onOpen) return <span className="text-text-accent text-xs font-mono" title={title}>{text}</span>;
  return (
    <button
      type="button"
      onClick={stop(onOpen)}
      aria-label={ariaLabel}
      title={title}
      className="inline-flex items-center gap-1.5 min-h-8 px-2 py-0.5 rounded-sm bg-primary/8 hover:bg-primary/16 border border-primary/20 text-left text-primary text-xs font-medium transition-colors cursor-pointer"
    >
      <BookOpen className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
      <span className="font-mono">{text}</span>
    </button>
  );
};

const References = ({ row, onViewArchivio }: Pick<CatastoRowProps, "row" | "onViewArchivio">) => {
  const t = useT(catastoRowMessages);
  const volume = row.volume || "?";
  const foglio = row.foglio || "?";
  const canViewCampione = Boolean(row.codice_archivio && onViewArchivio);

  const portata = row.segnatura_portata ? parseSegnaturaPortata(row.segnatura_portata) : null;
  const canViewPortata = Boolean(portata && row.codice_archivio_portata && portata.volume && portata.carta && onViewArchivio);
  const portataText = portata
    ? [portata.fondo, portata.volume && portata.carta ? `${t("vol")} ${portata.volume}, ${t("carta")} ${portata.carta}` : portata.testo]
        .filter(Boolean)
        .join(", ")
    : "";

  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <div>
        <span className="sr-only">{t("campione")}</span>
        <CartaLink
          text={`${t("vol")} ${volume}, ${t("carta")} ${foglio}`}
          ariaLabel={t("campioneAria", { volume, carta: foglio })}
          title={canViewCampione ? t("viewManuscript") : t("notDigitized")}
          onOpen={canViewCampione ? () => onViewArchivio?.(row, "campione") : undefined}
        />
      </div>
      {portata && (
        <div>
          <span className="block text-xs mb-0.5 small-caps text-accent">{t("portata")}</span>
          <CartaLink
            text={portataText}
            ariaLabel={t("portataAria", { volume: portata.volume ?? "", carta: portata.carta ?? "" })}
            title={canViewPortata ? t("viewPortata", { segnatura: row.segnatura_portata ?? "" }) : t("portataTitle", { segnatura: row.segnatura_portata ?? "" })}
            onOpen={canViewPortata ? () => onViewArchivio?.(row, "portata") : undefined}
          />
        </div>
      )}
    </div>
  );
};

const Location = ({ row }: { row: Fuoco }) => {
  const t = useT(catastoRowMessages);
  const dettaglio = piviereEPopolo(row.piviere, row.popolo);
  return (
    <div className="text-sm">
      <div className={row.quartiere ? "text-text-main font-semibold" : missing}>
        {row.quartiere || t("quartiereNd")}
        {dettaglio && <span className="font-medium text-text-accent">, {dettaglio}</span>}
      </div>
      <div className="text-xs text-text-accent">{row.serie || t("serieNd")}</div>
    </div>
  );
};

const Fiorini = ({ value }: { value: number | null | undefined }) => {
  const t = useT(catastoRowMessages);
  const { lang } = useLanguage();
  const n = cifra(value, lang);
  if (n === null) return <span className={`text-sm ${missing}`}>{nonIndicato(lang)}</span>;
  return (
    <span className="inline-flex items-baseline gap-1">
      <span className="font-semibold text-base text-text-main tabular-nums">{n}</span>
      <span className="small-caps text-xs text-gold font-medium">{t("fiorini")}</span>
    </span>
  );
};

const Summary = ({ row }: { row: Fuoco }) => {
  const t = useT(catastoRowMessages);
  return (
    <div className="text-right">
      <Fiorini value={row.fortune} />
      <div className="text-xs text-text-accent">{row.casa || t("nd")}</div>
    </div>
  );
};

/* ---------- Scheda del fuoco (Dossier d'Archivio) ---------- */

const sectionTitle = "text-base font-serif font-semibold text-accent-strong border-b border-border-base pb-2 mb-3.5";

const ContoRow = ({ label, term, value, minus = false }: { label: string; term: string; value: number | null | undefined; minus?: boolean }) => {
  const { lang } = useLanguage();
  const n = cifra(value, lang);
  return (
    <div className="flex items-baseline justify-between gap-4 py-1 border-b border-border-base/40 last:border-b-0">
      <dt className="flex items-center gap-1 text-text-accent text-sm">
        {label} <GlossaryTerm id={term} />
      </dt>
      <dd className={`m-0 tabular-nums text-right text-sm font-medium ${minus && n !== null && Number(value) !== 0 ? "text-accent" : "text-text-main"}`}>
        {n === null ? <span className={missing}>{nonIndicato(lang)}</span> : minus && Number(value) !== 0 ? `− ${n}` : n}
      </dd>
    </div>
  );
};

const Voce = ({ label, value }: { label: string; value?: string | null }) => {
  const t = useT(catastoRowMessages);
  return (
    <div className="bg-bg-main/70 border border-border-base/60 rounded-ui px-3 py-2">
      <dt className={`${smallCapsLabel} text-xs`}>{label}</dt>
      <dd className={`m-0 text-sm mt-0.5 ${value ? "text-text-main font-medium" : missing}`}>{value || t("noData")}</dd>
    </div>
  );
};

const EconomicDetails = ({ row }: { row: Fuoco }) => {
  const t = useT(catastoRowMessages);
  const { lang } = useLanguage();
  const imponibile = cifra(row.imponibile, lang);
  return (
    <section
      aria-labelledby={`${detailsId(row.id)}-eco`}
      className="@container bg-bg-card border border-border-base rounded-lg p-3 md:p-4"
    >
      <h3 id={`${detailsId(row.id)}-eco`} className={sectionTitle}>
        {t("economicDetails")}
      </h3>
      {/* La stima si legge come un libro mastro: voci, deduzioni col meno, imponibile evidenziato. */}
      <dl className="m-0 text-sm">
        <ContoRow label={t("fortune")} term="fortune" value={row.fortune} />
        <ContoRow label={t("credito")} term="credito" value={row.credito} />
        <ContoRow label={t("creditoM")} term="credito_m" value={row.credito_m} />
        <ContoRow label={t("deduzioni")} term="deduzioni" value={row.deduzioni} minus />
        <div className="flex items-baseline justify-between gap-4 px-2.5 py-2 mt-2 rounded-sm bg-bg-subtle/80 border-t border-border-base font-semibold text-accent-strong">
          <dt className="flex items-center gap-1">
            {t("imponibile")} <GlossaryTerm id="imponibile" />
          </dt>
          <dd className="m-0 tabular-nums text-right text-base">
            {imponibile ?? <span className={`${missing} font-normal text-sm`}>{nonIndicato(lang)}</span>}
          </dd>
        </div>
      </dl>

      <dl className="mt-4 grid grid-cols-1 @xs:grid-cols-3 gap-2.5 text-sm">
        <Voce label={t("bestiame")} value={row.bestiame} />
        <Voce label={t("immigrazione")} value={row.immigrazione} />
        <Voce label={t("rapporto")} value={row.rapporto_mestiere} />
      </dl>

      <div className="mt-4 pt-3 border-t border-border-base/70 text-sm">
        <h4 className={`${smallCapsLabel} text-xs font-semibold mb-1`}>{t("particolarita")}</h4>
        <p className={`m-0 ${row.particolarita_fuoco ? "text-text-main font-serif" : missing}`}>
          {row.particolarita_fuoco || t("noParticolarita")}
        </p>
      </div>
    </section>
  );
};

const FamilyComposition = ({ row, loading, parenti }: { row: Fuoco; loading: boolean; parenti: Parenti[] }) => {
  const t = useT(catastoRowMessages);
  const title = loading
    ? t("family")
    : parenti.length === 1
      ? t("familyCountOne")
      : t("familyCount", { n: parenti.length });
  return (
    <section
      aria-labelledby={`${detailsId(row.id)}-fam`}
      className="bg-bg-card border border-border-base rounded-lg p-3 md:p-4"
    >
      <h3 id={`${detailsId(row.id)}-fam`} className={sectionTitle}>
        {title}
      </h3>
      {loading ? (
        <p className="text-sm text-text-accent italic" role="status">{t("loading")}</p>
      ) : parenti.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-border-base bg-bg-subtle/50">
                {[t("colRelative"), t("colAge"), t("colStatus")].map((label, i) => (
                  <th
                    key={label}
                    scope="col"
                    className={`py-2 px-2.5 text-xs small-caps font-semibold text-accent-strong ${i === 1 ? "text-right" : "text-left"}`}
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {parenti.map((parente, idx) => (
                <tr key={idx} className="border-b border-border-base/40 last:border-b-0 align-top">
                  <td className="py-2 px-2.5 font-medium text-text-main">
                    {parente.parentela_desc || t("member")}
                    {parente.sesso && (
                      <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded-sm bg-bg-subtle text-[11px] font-semibold text-text-accent">
                        {parente.sesso}
                      </span>
                    )}
                  </td>
                  <td className="py-2 px-2.5 text-right tabular-nums text-text-main">{eta(parente.eta)}</td>
                  <td className="py-2 px-2.5 text-text-main">
                    {parente.stato_civile}
                    {parente.particolarita && <span className="block text-xs italic text-text-accent mt-0.5">{parente.particolarita}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className={`text-sm ${missing}`}>{t("noRelatives")}</p>
      )}
    </section>
  );
};

const Actions = ({ row, onViewArchivio, onSegnala, linkMappa = true }: Pick<CatastoRowProps, "row" | "onViewArchivio" | "onSegnala" | "linkMappa">) => {
  const t = useT(catastoRowMessages);
  const secondaryAction =
    "min-h-10 inline-flex items-center gap-1.5 px-3 rounded-ui border border-border-base bg-bg-card hover:bg-item-hover text-xs sm:text-sm font-medium transition-colors cursor-pointer";
  return (
    <div className="mt-4 pt-3.5 border-t border-border-base flex flex-wrap items-center gap-2.5">
      {row.codice_archivio && onViewArchivio && (
        <button
          type="button"
          onClick={stop(() => onViewArchivio(row, "campione"))}
          className="min-h-10 inline-flex items-center gap-2 px-4 rounded-ui bg-primary text-on-primary hover:bg-primary/90 text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <BookOpen className="h-4 w-4" aria-hidden="true" />
          {t("openCarta", { carta: row.foglio || "?" })}
        </button>
      )}
      {linkMappa && typeof row.id_registrazione === "number" && row.id_registrazione > 0 && (
        <Link
          to={urlLuogo(row.id_registrazione)}
          onClick={(e) => e.stopPropagation()}
          className={`${secondaryAction} text-primary`}
        >
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {t("placeOnMap")}
        </Link>
      )}
      <ModificaFuoco idFuoco={row.id} className={`${secondaryAction} text-primary`}>
        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
        {t("edit")}
      </ModificaFuoco>
      {!row.segnatura_portata && onSegnala && (
        <button
          type="button"
          onClick={stop(() => onSegnala(row, "segnatura"))}
          className={`${secondaryAction} text-text-accent hover:text-primary`}
        >
          {t("portataMissing")}
        </button>
      )}
      {onSegnala && (
        <button
          type="button"
          onClick={stop(() => onSegnala(row, "dato_errato"))}
          className={`${secondaryAction} text-text-accent hover:text-accent ml-auto`}
          title={t("reportTitle")}
        >
          <Flag className="h-3.5 w-3.5" aria-hidden="true" />
          {t("report")}
        </button>
      )}
    </div>
  );
};

/** Scheda completa del fuoco: nella tabella e nel pannello della mappa. */
export const SchedaFuoco = ({ row, loadingParenti, parentiData, onSegnala, onViewArchivio, linkMappa }: Omit<CatastoRowProps, "expanded" | "onRowClick">) => (
  <div className="@container">
    <div className="grid grid-cols-1 @2xl:grid-cols-2 gap-3">
      <EconomicDetails row={row} />
      <FamilyComposition row={row} loading={loadingParenti} parenti={parentiData} />
    </div>
    <Actions row={row} onViewArchivio={onViewArchivio} onSegnala={onSegnala} linkMappa={linkMappa} />
  </div>
);

/* ---------- Riga della tabella ---------- */

const CatastoRow = forwardRef<HTMLTableRowElement, CatastoRowProps>(
  ({ row, expanded, onRowClick, loadingParenti, parentiData, onViewArchivio, onSegnala }, ref) => {
    const t = useT(catastoRowMessages);
    const selected = useOptionalCompare()?.isSelected(row.id) ?? false;
    const filetto = `border-l-[3px] ${expanded ? "border-l-accent" : selected ? "border-l-primary" : "border-l-transparent"}`;
    return (
      <>
        <tr
          ref={ref}
          onClick={() => onRowClick(row.id)}
          className={`cursor-pointer transition-colors border-b border-border-base/60 align-top ${
            expanded
              ? "bg-item-selected-open"
              : selected
                ? "bg-primary/6"
                : "bg-bg-table hover:bg-item-hover/55"
          }`}
        >
          <td className={`pl-3 pr-0 py-2 w-10 ${filetto}`}>
            <CompareCheckbox row={row} />
          </td>
          <td className="px-3 py-2">
            <div className={`font-serif text-base leading-snug ${expanded ? "text-accent-strong font-semibold" : "text-text-main font-semibold"}`}>
              {row.nome}
            </div>
            <div className={`text-xs ${row.mestiere ? "text-text-accent" : "text-text-accent/75 italic"}`}>
              {row.mestiere || t("noOccupation")}
            </div>
          </td>
          <td className="px-3 py-2">
            <Location row={row} />
          </td>
          <td className="px-3 py-2">
            <Summary row={row} />
          </td>
          <td className="px-3 py-2">
            <References row={row} onViewArchivio={onViewArchivio} />
          </td>
          <td className="px-2 py-1 text-right">
            <ExpandButton row={row} expanded={expanded} onRowClick={onRowClick} />
          </td>
        </tr>

        {expanded && (
          <tr id={detailsId(row.id)} className="bg-item-selected-open">
            <td colSpan={6} className={`px-3 md:px-4 py-4 border-b border-border-base ${filetto}`}>
              <SchedaFuoco
                row={row}
                loadingParenti={loadingParenti}
                parentiData={parentiData}
                onSegnala={onSegnala}
                onViewArchivio={onViewArchivio}
              />
            </td>
          </tr>
        )}
      </>
    );
  },
);

export const CatastoMobileCard = React.memo(
  forwardRef<HTMLDivElement, CatastoRowProps>(
    ({ row, expanded, onRowClick, loadingParenti, parentiData, onViewArchivio, onSegnala }, ref) => {
      const t = useT(catastoRowMessages);
      const selected = useOptionalCompare()?.isSelected(row.id) ?? false;
      return (
        <div
          ref={ref}
          onClick={() => onRowClick(row.id)}
          className={`p-4 rounded-lg border border-border-base border-l-[3px] shadow-xs transition-colors cursor-pointer ${
            expanded
              ? "bg-item-selected-open border-l-accent"
              : selected
                ? "bg-primary/6 border-l-primary"
                : "bg-bg-card border-l-border-strong/50 hover:bg-item-hover/50"
          }`}
        >
          <div className="flex justify-between items-start gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-serif text-lg leading-snug text-text-main font-semibold">{row.nome}</h3>
              <p className="text-xs text-text-accent mt-0.5">{row.mestiere || t("noOccupation")}</p>
            </div>
            <div className="flex-shrink-0 -mt-1.5 -mr-1.5">
              <ExpandButton row={row} expanded={expanded} onRowClick={onRowClick} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-border-base/50">
            <Location row={row} />
            <Summary row={row} />
          </div>

          <div className="flex items-end justify-between gap-2 mt-3 pt-2.5 border-t border-border-base/40">
            <References row={row} onViewArchivio={onViewArchivio} />
            <CompareCheckbox row={row} withLabel />
          </div>

          {expanded && (
            <div
              id={detailsId(row.id)}
              className="mt-4 pt-4 border-t border-border-base cursor-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <SchedaFuoco
                row={row}
                loadingParenti={loadingParenti}
                parentiData={parentiData}
                onSegnala={onSegnala}
                onViewArchivio={onViewArchivio}
              />
            </div>
          )}
        </div>
      );
    },
  ),
);

export default React.memo(CatastoRow);
