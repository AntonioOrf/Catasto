import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Check, Send, X } from "lucide-react";
import {
  CAMPI_SEGNALABILI_FUOCO,
  DATI_PARENTE,
  SEGNALAZIONE_LIMITS,
  SEGNATURA_PREFISSO,
  TIPI_SEGNALAZIONE_FUOCO,
  campoParente,
  etichettaCampo,
  etichettaDato,
  conSigla,
  leggiCampoParente,
  siglaCampo,
  soloCifre,
  valoreCampo,
  type Fuoco,
  type TipoSegnalazione,
  type TipoSegnalazioneFuoco,
} from "@catasto/shared";
import { useCreateSegnalazione } from "../api/create-segnalazione";
import { eta } from "../../catasto/lib/formato";
import { useModal } from "../../../hooks/useModal";
import { userMessage } from "../../../api/client";
import { fetchParentiData } from "../../../api/catastoService";
import { useImmagine } from "../lib/useImmagine";
import CampiContatto from "./CampiContatto";
import { contattoMessages } from "./contatto.messages";
import { useLanguage, useT } from "../../../i18n";
import { segnalazioneModalMessages as messages } from "./SegnalazioneModal.messages";

interface SegnalazioneModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** Riga del catasto da cui parte la segnalazione. */
  row: Fuoco | null;
  /** Tipo preselezionato: dal visore si segnala una segnatura, dalla tabella un dato. */
  defaultTipo?: TipoSegnalazione;
}

const PRIMO_CAMPO = CAMPI_SEGNALABILI_FUOCO[0];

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

export default function SegnalazioneModal({
  isOpen,
  onClose,
  row,
  defaultTipo = "dato_errato",
}: SegnalazioneModalProps) {
  const [tipo, setTipo] = useState<TipoSegnalazione>(defaultTipo);
  const [campo, setCampo] = useState(PRIMO_CAMPO);
  const [valoreProposto, setValoreProposto] = useState("");
  const [note, setNote] = useState("");
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [altroFondo, setAltroFondo] = useState(false);

  const mutation = useCreateSegnalazione();
  const { lang } = useLanguage();
  const t = useT(messages);
  const tContatto = useT(contattoMessages);
  const immagine = useImmagine();
  const { togli } = immagine;

  // La stessa chiave della scheda aperta: di solito è già in memoria.
  const { data: parenti = [] } = useQuery({
    queryKey: ["parenti", lang, row?.id],
    queryFn: ({ signal }) => fetchParentiData(row!.id, signal),
    enabled: isOpen && row !== null && tipo === "dato_errato",
    staleTime: 10 * 60 * 1000,
  });
  const membro = leggiCampoParente(campo);

  useEffect(() => {
    if (!isOpen) return;
    setTipo(defaultTipo);
    setCampo(PRIMO_CAMPO);
    setValoreProposto("");
    setNote("");
    setWebsite("");
    setAltroFondo(false);
    togli();
    mutation.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset sull'apertura, non a ogni render della mutation
  }, [isOpen, defaultTipo]);

  const dialogRef = useRef<HTMLDivElement>(null);
  useModal(isOpen, onClose, dialogRef);

  // Volume e foglio: sigla fissa e solo cifre, così la proposta non si presta a equivoci.
  const sigla = tipo === "dato_errato" ? siglaCampo(campo) : null;
  const prefisso = tipo === "segnatura" && !altroFondo ? SEGNATURA_PREFISSO : sigla;
  const scegliCampo = (nuovo: string) => {
    setCampo(nuovo);
    if (siglaCampo(nuovo)) setValoreProposto(soloCifre);
  };

  const valoreAttuale = tipo === "dato_errato" ? valoreCampo(row, campo, parenti) : "";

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
      email,
      immagine: immagine.base64,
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
            {mutation.data.immagine_scartata && <p className="text-sm text-text-main">{tContatto("imageDropped")}</p>}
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
                      onChange={() => {
                        setTipo(tipoOption);
                        if (tipoOption === "dato_errato") scegliCampo(campo);
                      }}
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
                {parenti.length > 0 && (
                  <div>
                    <label htmlFor="segn-persona" className={labelClasses}>{t("wrongSubject")}</label>
                    <select
                      id="segn-persona"
                      value={membro?.n ?? ""}
                      onChange={(e) => setCampo(e.target.value ? campoParente(Number(e.target.value), "eta") : PRIMO_CAMPO)}
                      className={inputClasses}
                    >
                      <option value="">{t("subjectHousehold")}</option>
                      {parenti.map((p) => (
                        <option key={p.n} value={p.n}>
                          {[`${p.n}. ${p.parentela_desc || t("subjectMember")}`, p.sesso, eta(p.eta, lang)].filter(Boolean).join(", ")}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div>
                  <label htmlFor="segn-campo" className={labelClasses}>{t("wrongField")}</label>
                  <select
                    id="segn-campo"
                    value={campo}
                    onChange={(e) => scegliCampo(e.target.value)}
                    className={inputClasses}
                  >
                    {membro
                      ? DATI_PARENTE.map((dato) => (
                          <option key={dato} value={campoParente(membro.n, dato)}>
                            {etichettaDato(dato, lang)}
                          </option>
                        ))
                      : CAMPI_SEGNALABILI_FUOCO.map((key) => (
                          <option key={key} value={key}>
                            {etichettaCampo(key, lang)}
                          </option>
                        ))}
                  </select>
                </div>
                <div>
                  <span className={labelClasses}>{t("currentValue")}</span>
                  <p className="text-sm text-text-main bg-bg-main border border-dashed border-border-base rounded-ui px-3 py-2">
                    {conSigla(campo, valoreAttuale) || <span className="italic text-text-accent">{t("empty")}</span>}
                  </p>
                </div>
              </>
            )}

            <div>
              <label htmlFor="segn-valore" className={labelClasses}>
                {tipo === "segnatura" ? t("correctSegnatura") : t("correctValueOptional")}
              </label>
              <div className="flex items-stretch">
                {prefisso && (
                  <span className="flex items-center whitespace-nowrap rounded-l-ui border border-r-0 border-border-base bg-bg-sidebar px-3 text-sm text-text-accent">
                    {prefisso}
                  </span>
                )}
                <input
                  id="segn-valore"
                  type="text"
                  value={valoreProposto}
                  inputMode={sigla ? "numeric" : undefined}
                  onChange={(e) => setValoreProposto(sigla ? soloCifre(e.target.value) : e.target.value)}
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
                  className={`${inputClasses} ${prefisso ? "rounded-l-none" : ""}`}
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

            <CampiContatto
              idPrefix="segn"
              email={email}
              onEmail={setEmail}
              immagine={immagine}
              labelClasses={labelClasses}
              inputClasses={inputClasses}
            />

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
                disabled={mutation.isPending || immagine.inCorso}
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
