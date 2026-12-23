import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Check, Send, X } from "lucide-react";
import {
  FIELD_REGISTRY,
  SEGNALAZIONE_LIMITS,
  SEGNATURA_PREFISSO,
  TIPI_SEGNALAZIONE_FUOCO,
  type Fuoco,
  type TipoSegnalazione,
  type TipoSegnalazioneFuoco,
} from "@catasto/shared";
import { useCreateSegnalazione } from "../api/create-segnalazione";
import { useModal } from "../../../hooks/useModal";
import { userMessage } from "../../../api/client";
import { fieldLabel, useLanguage, useT } from "../../../i18n";
import { segnalazioneModalMessages as messages } from "./SegnalazioneModal.messages";

interface SegnalazioneModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Riga del catasto da cui parte la segnalazione. */
  row: Fuoco | null;
  /** Tipo preselezionato: dal visore si segnala una segnatura, dalla tabella un dato. */
  defaultTipo?: TipoSegnalazione;
}

const REPORTABLE = FIELD_REGISTRY.filter((f) => f.reportable && !f.editorial);

/** Etichette dei tipi: quelle di `@catasto/shared` restano italiane per il backend. */
const TIPO_MESSAGE_KEY = {
  dato_errato: "typeDatoErrato",
  segnatura: "typeSegnatura",
  altro: "typeAltro",
} as const satisfies Record<TipoSegnalazioneFuoco, keyof typeof messages.it>;

/**
 * Segnatura completa da inviare: il prefisso del fondo è implicito, a meno che
 * l'utente dichiari un altro fondo o lo abbia già scritto per esteso.
 */
const composeSegnatura = (value: string, altroFondo: boolean): string => {
  const trimmed = value.trim();
  if (!trimmed || altroFondo || /^asfi\b/i.test(trimmed)) return trimmed;
  return `${SEGNATURA_PREFISSO} ${trimmed}`;
};

/**
 * Chiavi del registry che nel Fuoco hanno un nome diverso. Le altre chiavi
 * segnalabili coincidono con la proprietà (nome, volume, credito_m, ...).
 */
const FUOCO_PROPERTY: Partial<Record<string, keyof Fuoco>> = {
  rapporto: "rapporto_mestiere",
};

/** Il valore attualmente mostrato all'utente per il campo scelto. */
const currentValue = (row: Fuoco | null, campo: string): string => {
  const raw = (row as Record<string, unknown> | null)?.[FUOCO_PROPERTY[campo] ?? campo];
  return raw === null || raw === undefined || raw === "" ? "" : String(raw);
};

export default function SegnalazioneModal({
  isOpen,
  onClose,
  row,
  defaultTipo = "dato_errato",
}: SegnalazioneModalProps) {
  const [tipo, setTipo] = useState<TipoSegnalazione>(defaultTipo);
  const [campo, setCampo] = useState(REPORTABLE[0].key);
  const [valoreProposto, setValoreProposto] = useState("");
  const [note, setNote] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [altroFondo, setAltroFondo] = useState(false);

  const mutation = useCreateSegnalazione();
  const { lang } = useLanguage();
  const t = useT(messages);

  useEffect(() => {
    if (!isOpen) return;
    setTipo(defaultTipo);
    setCampo(REPORTABLE[0].key);
    setValoreProposto("");
    setNote("");
    setWebsite("");
    setAltroFondo(false);
    mutation.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset sull'apertura, non a ogni render della mutation
  }, [isOpen, defaultTipo]);

  const dialogRef = useRef<HTMLDivElement>(null);
  useModal(isOpen, onClose, dialogRef);

  const valoreAttuale = useMemo(
    () => (tipo === "dato_errato" ? currentValue(row, campo) : ""),
    [row, campo, tipo],
  );

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({
      id_fuoco: row?.id ?? null,
      tipo,
      campo: tipo === "dato_errato" ? campo : null,
      // Snapshot: la segnalazione deve restare leggibile anche se il dato
      // cambia prima che la redazione la esamini.
      valore_attuale: valoreAttuale || null,
      valore_proposto:
        (tipo === "segnatura" ? composeSegnatura(valoreProposto, altroFondo) : valoreProposto) ||
        null,
      note: note || null,
      email: email || null,
      website,
    });
  };

  const labelClasses = "block text-xs small-caps font-semibold text-accent-strong mb-1";
  const inputClasses =
    "w-full bg-bg-card border border-border-strong text-text-main text-sm rounded-ui px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary transition-colors";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="segnalazione-title"
        tabIndex={-1}
        className="bg-bg-card border-0 sm:border border-border-base sm:rounded-lg shadow-lg w-full max-w-lg max-h-full sm:max-h-[90vh] flex flex-col overflow-hidden focus:outline-none"
      >
        <div className="flex items-start justify-between p-4 sm:p-5 border-b border-border-base bg-bg-sidebar">
          <div>
            <h2 id="segnalazione-title" className="text-lg font-serif font-semibold text-accent-strong flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-accent" aria-hidden="true" /> {t("title")}
            </h2>
            {row?.nome && (
              <p className="text-xs text-text-accent mt-1">
                {t("household")} <span className="font-semibold text-text-main">{row.nome}</span>
                {row.volume && t("volumeFolio", { volume: row.volume, foglio: row.foglio })}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-text-main hover:text-red-500 p-2.5 -m-2 rounded-ui transition-colors"
            title={t("close")}
            aria-label={t("close")}
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {mutation.isSuccess ? (
          <div className="p-6 flex flex-col items-center text-center gap-3">
            <Check className="h-12 w-12 text-green-600" />
            <h3 className="font-bold text-text-main">{t("sentTitle")}</h3>
            <p className="text-sm text-text-accent">{t("sentBody")}</p>
            <button
              type="button"
              onClick={onClose}
              className="mt-2 bg-primary text-on-primary px-4 py-2 rounded-ui text-sm font-bold hover:bg-primary/90 transition-colors"
            >
              {t("close")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 space-y-4 overflow-y-auto">
            <fieldset>
              <legend className={labelClasses}>{t("typeLegend")}</legend>
              {/* Pulsanti rapidi invece di un menu (issue #13): i tipi sono tre e
                  vederli tutti costa un clic in meno. Radio native nascoste: la
                  navigazione con le frecce viene gratis. */}
              <div className="grid grid-cols-3 gap-2">
                {TIPI_SEGNALAZIONE_FUOCO.map((tipoOption) => (
                  <label key={tipoOption} className="cursor-pointer">
                    <input
                      type="radio"
                      name="segn-tipo"
                      value={tipoOption}
                      checked={tipo === tipoOption}
                      onChange={() => setTipo(tipoOption)}
                      className="sr-only peer"
                    />
                    <span className="flex h-full items-center justify-center text-center rounded-ui border border-border-base bg-bg-main px-2 py-2 text-xs font-semibold text-text-main transition-colors hover:bg-item-hover peer-checked:bg-primary peer-checked:border-primary peer-checked:text-on-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/60">
                      {t(TIPO_MESSAGE_KEY[tipoOption])}
                    </span>
                  </label>
                ))}
              </div>
              {tipo === "segnatura" && (
                <p className="text-[11px] text-text-accent mt-1 italic">{t("segnaturaHint")}</p>
              )}
            </fieldset>

            {tipo === "dato_errato" && (
              <>
                <div>
                  <label htmlFor="segn-campo" className={labelClasses}>{t("wrongField")}</label>
                  <select
                    id="segn-campo"
                    value={campo}
                    onChange={(e) => setCampo(e.target.value)}
                    className={inputClasses}
                  >
                    {REPORTABLE.map((f) => (
                      <option key={f.key} value={f.key}>
                        {fieldLabel(f.key, lang)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <span className={labelClasses}>{t("currentValue")}</span>
                  <p className="text-sm text-text-main bg-bg-main border border-dashed border-border-base rounded-ui px-3 py-2">
                    {valoreAttuale || <span className="italic text-text-accent">{t("empty")}</span>}
                  </p>
                </div>
              </>
            )}

            <div>
              <label htmlFor="segn-valore" className={labelClasses}>
                {tipo === "segnatura" ? t("correctSegnatura") : t("correctValueOptional")}
              </label>
              <div className="flex items-stretch">
                {tipo === "segnatura" && !altroFondo && (
                  <span className="flex items-center whitespace-nowrap rounded-l-ui border border-r-0 border-border-base bg-bg-sidebar px-3 text-sm text-text-accent">
                    {SEGNATURA_PREFISSO}
                  </span>
                )}
                <input
                  id="segn-valore"
                  type="text"
                  value={valoreProposto}
                  onChange={(e) => setValoreProposto(e.target.value)}
                  // Il prefisso del fondo viene anteposto all'invio: conta nel limite del backend.
                  maxLength={
                    tipo === "segnatura" && !altroFondo
                      ? SEGNALAZIONE_LIMITS.valore - SEGNATURA_PREFISSO.length - 1
                      : SEGNALAZIONE_LIMITS.valore
                  }
                  required={tipo === "segnatura"}
                  placeholder={
                    tipo !== "segnatura"
                      ? t("correctValuePlaceholder")
                      : altroFondo
                        ? t("fullSegnaturaPlaceholder")
                        : t("volumeFolioPlaceholder")
                  }
                  className={`${inputClasses} ${tipo === "segnatura" && !altroFondo ? "rounded-l-none" : ""}`}
                />
              </div>
              {tipo === "segnatura" && (
                <label className="mt-1.5 flex items-center gap-1.5 text-[11px] text-text-accent cursor-pointer">
                  <input
                    type="checkbox"
                    checked={altroFondo}
                    onChange={(e) => setAltroFondo(e.target.checked)}
                    className="accent-primary"
                  />
                  {t("otherFonds", { prefix: SEGNATURA_PREFISSO })}
                </label>
              )}
            </div>

            <div>
              <label htmlFor="segn-note" className={labelClasses}>{t("notes")}</label>
              <textarea
                id="segn-note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={SEGNALAZIONE_LIMITS.note}
                rows={3}
                placeholder={t("notesPlaceholder")}
                className={inputClasses}
              />
            </div>

            <div>
              <label htmlFor="segn-email" className={labelClasses}>{t("email")}</label>
              <input
                id="segn-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                maxLength={SEGNALAZIONE_LIMITS.email}
                aria-describedby="segn-email-privacy"
                className={inputClasses}
              />
              <p id="segn-email-privacy" className="mt-1 text-xs text-text-accent">{t("privacy")}</p>
            </div>

            {/* Honeypot: fuori dal flusso di tab e invisibile allo screen reader.
                Compilato solo da bot che riempiono ogni input del form. */}
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute opacity-0 h-0 w-0 pointer-events-none"
            />

            {mutation.isError && (
              <p role="alert" className="text-sm text-red-600 dark:text-red-400">{userMessage(mutation.error, t("sendError"), lang)}</p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-border-base">
              <button
                type="button"
                onClick={onClose}
                className="min-h-11 px-2 text-sm text-text-accent hover:underline"
              >
                {t("cancel")}
              </button>
              <button
                type="submit"
                disabled={mutation.isPending}
                className="flex items-center gap-2 min-h-11 bg-primary text-on-primary px-4 rounded-ui text-sm font-bold hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {mutation.isPending ? t("sending") : t("send")}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
