import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  CAMPI_CORREGGIBILI,
  campoParente,
  conSigla,
  DATI_PARENTE,
  etichettaCampo,
  etichettaDato,
  listaDelCampo,
  MOTIVO_MAX,
  siglaCampo,
  soloCifre,
  tipoCorreggibile,
  type FuocoCorreggibile,
  type Grezzo,
} from "@catasto/shared";
import { userMessage } from "../../../api/client";
import Spinner from "../../../components/common/Spinner";
import { useModal } from "../../../hooks/useModal";
import { useCorreggiFuoco, useFuocoCorreggibile } from "../api";
import { campo as stileCampo, etichetta, pulsantePieno, pulsanteVuoto } from "../stili";
import { giornoEOra, provenienza } from "../testi";

export interface SegnalazioneDaCorreggere {
  id: number;
  campo: string | null;
  valore_proposto: string | null;
}

interface Props {
  idFuoco: number;
  segnalazione?: SegnalazioneDaCorreggere;
  onClose: () => void;
}

const inTesto = (valore: Grezzo): string => (valore === null ? "" : String(valore));

/** Ciò che si scrive nel modulo come valore da salvare. */
function daTesto(campo: string, testo: string): Grezzo {
  if (tipoCorreggibile(campo) === "testo") return testo;
  return testo === "" ? null : Number(testo);
}

/** La proposta di chi segnala, se il modulo sa rappresentarla. */
function daProposta(dati: FuocoCorreggibile, s?: SegnalazioneDaCorreggere): Record<string, string> {
  const proposta = s?.valore_proposto?.trim();
  if (!s?.campo || !proposta || !Object.hasOwn(dati.valori, s.campo)) return {};
  const tipo = tipoCorreggibile(s.campo);
  if (tipo === "testo") return { [s.campo]: proposta };
  if (tipo === "intero") {
    // «c. 12» vale 12; una proposta come «12v» o «circa 40» la legge il redattore, qui non si indovina.
    const numero = /^(?:(?:vol|v|c|f)\.\s*)?(\d+)$/i.exec(proposta)?.[1];
    return numero ? { [s.campo]: numero } : {};
  }
  const voce = dati.liste[listaDelCampo(s.campo)]?.find((v) => v.label.toLowerCase() === proposta.toLowerCase());
  return voce ? { [s.campo]: String(voce.id) } : {};
}

const imponibileAtteso = (fortune: Grezzo, deduzioni: Grezzo): number | null =>
  typeof fortune === "number" && typeof deduzioni === "number" ? Math.max(fortune - deduzioni, 0) : null;

export default function ModificaFuocoModal({ idFuoco, segnalazione, onClose }: Props) {
  const { data, error, isPending } = useFuocoCorreggibile(idFuoco);
  const modificato = useRef(false);
  const chiudi = () => {
    if (!modificato.current || window.confirm("Chiudere senza salvare le modifiche?")) onClose();
  };
  const finestra = useRef<HTMLDivElement>(null);
  useModal(true, chiudi, finestra);

  return (
    <div lang="it" className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/45 backdrop-blur-[2px] sm:p-4">
      <div
        ref={finestra}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modifica-fuoco-titolo"
        tabIndex={-1}
        className="bg-bg-card text-text-main sm:border border-border-base sm:rounded-lg shadow-lg w-full max-w-5xl h-full sm:h-auto sm:max-h-[92vh] flex flex-col overflow-hidden focus:outline-none"
      >
        <div className="flex items-start justify-between gap-4 p-4 sm:px-6 border-b border-border-base bg-bg-sidebar">
          <div>
            <h2 id="modifica-fuoco-titolo" className="text-xl font-serif font-semibold text-accent-strong">
              {data ? data.nome : "Modifica del fuoco"}
            </h2>
            <p className="text-sm text-text-accent">Fuoco {idFuoco}. Le modifiche salvate si vedono subito sul sito.</p>
          </div>
          <button type="button" onClick={chiudi} aria-label="Chiudi" className="min-h-11 min-w-11 -m-2 inline-flex items-center justify-center rounded-ui hover:bg-item-hover cursor-pointer">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {isPending ? (
          <Spinner label="Caricamento del fuoco" className="h-10 w-10 m-8" />
        ) : data ? (
          <Modulo
            dati={data}
            segnalazione={segnalazione}
            onModificato={(si) => (modificato.current = si)}
            onAnnulla={chiudi}
            onSalvato={onClose}
          />
        ) : (
          <p role="alert" className="m-6 text-text-symbols">
            {userMessage(error, "Impossibile caricare il fuoco")}
          </p>
        )}
      </div>
    </div>
  );
}

interface ModuloProps {
  dati: FuocoCorreggibile;
  segnalazione?: SegnalazioneDaCorreggere;
  onModificato: (si: boolean) => void;
  onAnnulla: () => void;
  onSalvato: () => void;
}

function Modulo({ dati, segnalazione, onModificato, onAnnulla, onSalvato }: ModuloProps) {
  const [bozze, setBozze] = useState<Record<string, string>>(() => daProposta(dati, segnalazione));
  const [motivo, setMotivo] = useState(segnalazione ? `Segnalazione #${segnalazione.id}` : "");
  const salva = useCorreggiFuoco(dati.id);

  // In una famiglia numerosa il dato segnalato sta molto più in basso.
  const segnalato = segnalazione?.campo;
  useEffect(() => {
    if (segnalato) document.getElementById(`modifica-${segnalato}`)?.scrollIntoView?.({ block: "center" });
  }, [segnalato]);

  const valore = (campo: string): Grezzo =>
    Object.hasOwn(bozze, campo) ? daTesto(campo, bozze[campo]) : dati.valori[campo];
  const cambiato = (campo: string) => {
    const nuovo = valore(campo);
    return (typeof nuovo === "string" ? nuovo.trim() : nuovo) !== dati.valori[campo];
  };
  const modifiche = Object.keys(bozze).filter(cambiato);
  const regolaImponibile = imponibileAtteso(dati.valori.fortune, dati.valori.deduzioni) === dati.valori.imponibile;

  const scrivi = (campo: string, testo: string) => {
    const nuove = { ...bozze, [campo]: testo };
    // L'imponibile segue fortune e deduzioni, se per questo fuoco la regola valeva già.
    if (regolaImponibile && (campo === "fortune" || campo === "deduzioni")) {
      const di = (c: string) => (Object.hasOwn(nuove, c) ? daTesto(c, nuove[c]) : dati.valori[c]);
      const atteso = imponibileAtteso(di("fortune"), di("deduzioni"));
      if (atteso !== null) nuove.imponibile = String(atteso);
    }
    setBozze(nuove);
    onModificato(true);
  };

  const invia = (e: FormEvent) => {
    e.preventDefault();
    salva.mutate(
      {
        motivo: motivo.trim(),
        id_segnalazione: segnalazione?.id ?? null,
        modifiche: modifiche.map((campo) => ({ campo, prima: dati.valori[campo], dopo: valore(campo) })),
      },
      { onSuccess: onSalvato },
    );
  };

  const leggibile = (campo: string, v: Grezzo): string => {
    if (v === null) return "vuoto";
    if (tipoCorreggibile(campo) !== "voce") return conSigla(campo, String(v));
    return dati.liste[listaDelCampo(campo)]?.find((x) => x.id === v)?.label ?? String(v);
  };

  const ingresso = (campo: string, nome: string) => {
    const id = `modifica-${campo}`;
    const intero = tipoCorreggibile(campo) === "intero";
    const sigla = siglaCampo(campo);
    const testo = bozze[campo] ?? inTesto(dati.valori[campo]);
    const stile = `${stileCampo} ${cambiato(campo) ? "border-gold ring-1 ring-gold" : ""}`;
    return (
      <div key={campo} className="min-w-0">
        <label htmlFor={id} className={etichetta}>
          {nome}
        </label>
        {tipoCorreggibile(campo) === "voce" ? (
          <select id={id} value={testo} onChange={(e) => scrivi(campo, e.target.value)} className={stile}>
            {dati.valori[campo] === null && <option value="">vuoto</option>}
            {dati.liste[listaDelCampo(campo)]?.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>
        ) : (
          <div className="flex items-stretch">
            {sigla && (
              <span className="flex items-center rounded-l-ui border border-r-0 border-border-strong bg-bg-sidebar px-3 text-sm text-text-accent">
                {sigla}
              </span>
            )}
            <input
              id={id}
              type="text"
              inputMode={intero ? "numeric" : undefined}
              maxLength={intero ? 10 : 255}
              value={testo}
              onChange={(e) => scrivi(campo, intero ? soloCifre(e.target.value) : e.target.value)}
              className={`${stile} ${sigla ? "rounded-l-none" : ""}`}
            />
          </div>
        )}
      </div>
    );
  };

  return (
    <form onSubmit={invia} className="flex-1 min-h-0 flex flex-col">
      <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-6">
        {segnalazione?.valore_proposto && (
          <p className="text-sm">
            Segnalazione #{segnalazione.id}
            {segnalazione.campo && `, ${etichettaCampo(segnalazione.campo)}`}: propone{" "}
            <strong className="font-semibold">{conSigla(segnalazione.campo, segnalazione.valore_proposto)}</strong>
          </p>
        )}

        <fieldset>
          <legend className="text-base font-serif font-semibold text-accent-strong mb-3">Fuoco</legend>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {Object.keys(CAMPI_CORREGGIBILI).map((campo) => ingresso(campo, etichettaCampo(campo)))}
          </div>
          <p className="mt-3 text-sm text-text-accent">
            Il luogo e la segnatura della portata non si cambiano da qui: il luogo determina anche la posizione sulla mappa, la
            segnatura si pubblica accettando una segnalazione.
          </p>
        </fieldset>

        {dati.membri.length > 0 && (
          <fieldset>
            <legend className="text-base font-serif font-semibold text-accent-strong mb-1">Famiglia</legend>
            <p className="mb-3 text-sm text-text-accent">Età 0: meno di un anno. Vuota: non dichiarata.</p>
            <ul className="divide-y divide-border-base border-y border-border-base">
              {dati.membri.map((n) => (
                <li key={n} role="group" aria-label={`Membro ${n}`} className="py-3 flex gap-3">
                  <span className="w-6 pt-7 text-right font-semibold tabular-nums text-text-accent">{n}</span>
                  <div className="flex-1 min-w-0 grid sm:grid-cols-2 lg:grid-cols-[2fr_1fr_5rem_2fr_2fr] gap-3">
                    {DATI_PARENTE.map((dato) => ingresso(campoParente(n, dato), etichettaDato(dato)))}
                  </div>
                </li>
              ))}
            </ul>
          </fieldset>
        )}

        {dati.storico.length > 0 && (
          <section aria-labelledby="modifica-storico">
            <h3 id="modifica-storico" className="text-base font-serif font-semibold text-accent-strong mb-2">
              Modifiche precedenti
            </h3>
            <ul className="text-sm space-y-2">
              {dati.storico.map((m) => (
                <li key={m.id}>
                  {etichettaCampo(m.campo)}: {leggibile(m.campo, m.prima)} → <strong className="font-semibold">{leggibile(m.campo, m.dopo)}</strong>
                  <span className="block text-text-accent">
                    {[provenienza(m), m.redattore, giornoEOra(m.created_at), m.motivo].filter(Boolean).join(" · ")}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <div className="border-t border-border-base p-4 sm:px-6 bg-bg-sidebar space-y-3">
        <div>
          <label htmlFor="modifica-motivo" className={etichetta}>
            Motivo o fonte (obbligatorio)
          </label>
          <input
            id="modifica-motivo"
            type="text"
            required
            maxLength={MOTIVO_MAX}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            placeholder="Es. letto sulla carta 12r del campione"
            className={stileCampo}
          />
        </div>
        {salva.isError && (
          <p role="alert" className="text-sm text-text-symbols">
            {userMessage(salva.error, "Modifiche non salvate")}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={modifiche.length === 0 || !motivo.trim() || salva.isPending} className={pulsantePieno}>
            {salva.isPending ? "Salvataggio…" : modifiche.length > 1 ? `Salva ${modifiche.length} modifiche` : "Salva la modifica"}
          </button>
          <button type="button" onClick={onAnnulla} className={pulsanteVuoto}>
            Annulla
          </button>
        </div>
      </div>
    </form>
  );
}
