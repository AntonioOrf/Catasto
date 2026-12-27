import { useState, type ReactNode } from "react";
import {
  conSigla,
  etichettaCampo,
  isDaModerare,
  SEGNALAZIONE_LIMITS,
  STATO_SEGNALAZIONE_LABELS,
  TIPO_SEGNALAZIONE_LABELS,
  valoreCampo,
  type SegnalazioneDettaglio,
  type StatoSegnalazione,
} from "@catasto/shared";
import { Link } from "react-router-dom";
import { userMessage } from "../../../api/client";
import Spinner from "../../../components/common/Spinner";
import ArchivioViewerModal from "../../catasto/components/ArchivioViewerModal";
import { parseSegnaturaPortata } from "../../catasto/lib/segnatura";
import { urlFuoco } from "../../catasto/lib/url-fuoco";
import { viewerVolume } from "../../catasto/lib/viewer-volume";
import { urlImmagine, useDecidi, useDettaglio } from "../api";
import { campo, etichetta, pulsantePieno, pulsanteVuoto } from "../stili";
import { giornoEOra, oggetto } from "../testi";
import Copie from "./Copie";
import ModificaFuoco from "./ModificaFuoco";

interface DettaglioProps {
  id: number;
  /** Una decisione è stata salvata; `chiuse` sono le copie respinte insieme. */
  onDecisa: (id: number, chiuse: number[]) => void;
}

export default function Dettaglio({ id, onDecisa }: DettaglioProps) {
  const { data, error, isPending } = useDettaglio(id);
  if (isPending) return <Spinner label="Caricamento della segnalazione" className="h-10 w-10 m-8" />;
  if (!data) {
    return (
      <p role="alert" className="m-6 text-text-symbols">
        {userMessage(error, "Impossibile caricare la segnalazione")}
      </p>
    );
  }
  return <Scheda s={data} onDecisa={onDecisa} />;
}

/** Il valore pubblicato adesso, da confrontare con la proposta. */
function valoreAttuale(s: SegnalazioneDettaglio): string | null {
  if (s.tipo === "segnatura") return s.fuoco?.segnatura_portata || "nessuna";
  if (s.tipo === "localizzazione") return s.posizione_attuale;
  if (s.tipo === "dato_errato" && s.campo) return conSigla(s.campo, valoreCampo(s.fuoco, s.campo, s.parenti)) || "vuoto";
  return null;
}

/** La carta da aprire accanto: quella della segnatura proposta, o il campione del fuoco. */
function cartaDaVedere(s: SegnalazioneDettaglio) {
  if (s.tipo === "segnatura") {
    const { volume, carta } = parseSegnaturaPortata(s.valore_proposto ?? "");
    if (!s.codice_archivio_proposta || !volume || !carta) return null;
    return { codiceArchivio: s.codice_archivio_proposta, volume, foglio: carta, riferimento: "portata" as const };
  }
  const campione = s.fuoco && viewerVolume(s.fuoco, "campione");
  return campione?.codiceArchivio ? { ...campione, riferimento: "campione" as const } : null;
}

function Riga({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <div className="grid sm:grid-cols-[11rem_1fr] gap-x-4 py-2 border-b border-border-base">
      <dt className="text-sm text-text-accent">{nome}</dt>
      <dd className="text-text-main break-words whitespace-pre-line">{children}</dd>
    </div>
  );
}

function Scheda({ s, onDecisa }: { s: SegnalazioneDettaglio; onDecisa: DettaglioProps["onDecisa"] }) {
  // Finché non ci si scrive la nota segue il server: può averla cambiata un altro redattore.
  const [bozza, setBozza] = useState<{ testo: string; partenza: string } | null>(null);
  const notaSalvata = s.nota_interna ?? "";
  const nota = bozza?.testo ?? notaSalvata;
  const notaDiAltri = bozza !== null && notaSalvata !== bozza.partenza;
  const [chiudiCopie, setChiudiCopie] = useState(true);
  const decidi = useDecidi(s.id);

  const aperta = isDaModerare(s.stato);
  const notaCambiata = nota.trim() !== (s.nota_interna ?? "");
  const respinge = chiudiCopie ? s.copie.length + 1 : 1;
  const attuale = valoreAttuale(s);
  const carta = cartaDaVedere(s);
  const luogo = s.fuoco && [s.fuoco.serie, s.fuoco.quartiere, s.fuoco.piviere, s.fuoco.popolo].filter(Boolean).join(" › ");

  const salva = (stato: StatoSegnalazione) => {
    const chiudi = chiudiCopie && s.copie.length > 0 && !isDaModerare(stato);
    decidi.mutate(
      {
        stato,
        stato_atteso: s.stato,
        ...(notaCambiata ? { nota_interna: nota.trim() || null } : {}),
        ...(chiudi ? { chiudi_copie: true } : {}),
      },
      {
        onSuccess: () => {
          setBozza(null);
          if (stato !== s.stato) onDecisa(s.id, chiudi ? s.copie.map((c) => c.id) : []);
        },
      },
    );
  };

  return (
    <article className={`p-4 sm:p-6 grid gap-6 lg:h-full ${carta ? "xl:grid-cols-[minmax(22rem,2fr)_3fr]" : "max-w-4xl"}`}>
      <div className="space-y-6 min-w-0">
        <header>
          <p className="text-sm text-text-accent">
            {TIPO_SEGNALAZIONE_LABELS[s.tipo]} #{s.id} · {STATO_SEGNALAZIONE_LABELS[s.stato].toLowerCase()} ·{" "}
            {giornoEOra(s.created_at)}
          </p>
          <h2 className="text-2xl font-serif font-semibold text-accent-strong">{oggetto(s)}</h2>
          {s.fuoco && (
            <p className="text-sm text-text-accent">
              Fuoco {s.fuoco.id}
              {luogo && ` · ${luogo}`}
            </p>
          )}
          {s.fuoco && (
            <div className="mt-3 flex flex-wrap gap-2">
              <ModificaFuoco idFuoco={s.fuoco.id} segnalazione={s} className={pulsanteVuoto}>
                Modifica i dati
              </ModificaFuoco>
              <Link to={urlFuoco(s.fuoco.id)} target="_blank" className={`${pulsanteVuoto} inline-flex items-center`}>
                Apri la scheda sul sito
              </Link>
            </div>
          )}
        </header>

        <dl className="border-t border-border-base">
          {s.campo && <Riga nome="Campo">{etichettaCampo(s.campo)}</Riga>}
          {attuale !== null && <Riga nome="Ora sul sito">{attuale}</Riga>}
          {s.tipo !== "segnatura" && s.valore_attuale && s.valore_attuale !== attuale && (
            <Riga nome="Quando fu segnalato">{s.valore_attuale}</Riga>
          )}
          {s.valore_proposto && (
            <Riga nome="Proposta">
              <strong className="text-lg font-semibold">{conSigla(s.campo, s.valore_proposto)}</strong>
            </Riga>
          )}
          {s.note && <Riga nome="Note di chi segnala">{s.note}</Riga>}
          {s.immagine && (
            <Riga nome="Immagine allegata">
              <a href={urlImmagine(s.id)} target="_blank" rel="noreferrer">
                <img src={urlImmagine(s.id)} alt="Allegata da chi segnala: si apre a grandezza intera" className="max-h-72 max-w-full border border-border-base" />
              </a>
            </Riga>
          )}
          {s.email && (
            <Riga nome="Email">
              <a href={`mailto:${s.email}`} className="text-primary hover:underline underline-offset-4">
                {s.email}
              </a>
            </Riga>
          )}
          {s.decisioni.length > 0 && (
            <Riga nome="Decisioni">
              <ul>
                {s.decisioni.map((d) => (
                  <li key={d.id}>
                    {STATO_SEGNALAZIONE_LABELS[d.stato]}, {d.redattore ?? "dal link dell'email"}, {giornoEOra(d.created_at)}
                  </li>
                ))}
              </ul>
            </Riga>
          )}
        </dl>

        <section aria-label="Decisione" className="space-y-4">
          {s.copie.length > 0 && <Copie s={s} insieme={chiudiCopie} onInsieme={setChiudiCopie} />}

          <div>
            <label htmlFor="nota-interna" className={etichetta}>
              Nota interna
            </label>
            <textarea
              id="nota-interna"
              rows={2}
              maxLength={SEGNALAZIONE_LIMITS.nota_interna}
              value={nota}
              onChange={(e) => setBozza({ testo: e.target.value, partenza: bozza?.partenza ?? notaSalvata })}
              className={campo}
            />
            {notaDiAltri && (
              <p role="status" className="mt-1 text-sm text-text-symbols">
                Un altro redattore ha cambiato la nota: «{notaSalvata || "vuota"}». Salvando la sostituisci con la tua.
              </p>
            )}
          </div>

          {decidi.isError && (
            <p role="alert" className="text-sm text-text-symbols">
              {userMessage(decidi.error, "Decisione non salvata")}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            {aperta ? (
              <>
                <button type="button" disabled={decidi.isPending} onClick={() => salva("accettata")} className={pulsantePieno}>
                  {s.tipo === "segnatura" ? "Accetta e pubblica" : "Accetta"}
                </button>
                <button type="button" disabled={decidi.isPending} onClick={() => salva("respinta")} className={pulsanteVuoto}>
                  {respinge > 1 ? `Respingi tutte e ${respinge}` : "Respingi"}
                </button>
                {s.stato === "nuova" && (
                  <button type="button" disabled={decidi.isPending} onClick={() => salva("in_esame")} className={pulsanteVuoto}>
                    Metti in esame
                  </button>
                )}
              </>
            ) : (
              <button type="button" disabled={decidi.isPending} onClick={() => salva("in_esame")} className={pulsanteVuoto}>
                {s.tipo === "segnatura" && s.stato === "accettata" ? "Ritira e riapri" : "Riapri"}
              </button>
            )}
            {notaCambiata && (
              <button type="button" disabled={decidi.isPending} onClick={() => salva(s.stato)} className={pulsanteVuoto}>
                Salva solo la nota
              </button>
            )}
          </div>
          {aperta && s.tipo !== "segnatura" && (
            <p className="text-sm text-text-accent">Accettare registra solo la decisione. Per cambiare il dato sul sito usa «Modifica i dati».</p>
          )}
        </section>
      </div>

      {carta && (
        <div className="h-[75vh] min-h-96 xl:h-full xl:sticky xl:top-0">
          <ArchivioViewerModal isOpen inline onClose={() => {}} nome={oggetto(s)} {...carta} />
        </div>
      )}
    </article>
  );
}
