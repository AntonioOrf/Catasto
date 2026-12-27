import { useState, type FormEvent } from "react";
import {
  NOME_REDATTORE_MAX,
  RUOLI,
  RUOLO_LABELS,
  type OperazioneRedattore,
  type RedattoreConToken,
  type RedattoreRiga,
  type Ruolo,
} from "@catasto/shared";
import { Check, Copy } from "lucide-react";
import { useAggiornaRedattore, useCreaRedattore, useEliminaRedattore, useNuovoToken, useRedattori, useSessione } from "../api";
import { campo, etichetta, pulsantePieno, pulsanteVuoto } from "../stili";
import { giorno, giornoEOra } from "../testi";
import { Attesa, Errore, Pagina, Sezione } from "./Pagina";

const ruolo = (v: string | null) => RUOLO_LABELS[v as Ruolo] ?? v;

/** Che cosa è successo, in una frase. */
function operazione({ campo: c, prima, dopo }: OperazioneRedattore): string {
  if (c === "creazione") return `Accesso creato come ${ruolo(dopo)}`;
  if (c === "nome") return `Nome cambiato da «${prima}» a «${dopo}»`;
  if (c === "ruolo") return `Ruolo cambiato da ${ruolo(prima)} a ${ruolo(dopo)}`;
  if (c === "token") return "Token rigenerato";
  if (c === "eliminazione") return "Accesso eliminato";
  return dopo === "true" ? "Accesso riattivato" : "Accesso sospeso";
}

const SceltaRuolo = ({ id, valore, onCambia, bloccato }: { id: string; valore: Ruolo; onCambia: (r: Ruolo) => void; bloccato?: boolean }) => (
  <select id={id} value={valore} disabled={bloccato} onChange={(e) => onCambia(e.target.value as Ruolo)} className={`${campo} min-h-11`}>
    {RUOLI.map((r) => (
      <option key={r} value={r}>
        {RUOLO_LABELS[r]}
      </option>
    ))}
  </select>
);

type Azione = "modifica" | "token" | "sospendi" | "elimina";

/** Gestione degli accessi, solo per gli admin. Chi ha lavorato si sospende e non si cancella: il registro lo cita. */
export default function Redattori() {
  const io = useSessione().data;
  const redattori = useRedattori();
  const crea = useCreaRedattore();
  const aggiorna = useAggiornaRedattore();
  const token = useNuovoToken();
  const elimina = useEliminaRedattore();
  const [nome, setNome] = useState("");
  const [nuovoRuolo, setNuovoRuolo] = useState<Ruolo>("base");
  /** Il redattore su cui si sta lavorando: modifica o conferma si aprono nella sua riga. */
  const [aperto, setAperto] = useState<{ id: number; azione: Azione } | null>(null);
  const [consegna, setConsegna] = useState<RedattoreConToken | null>(null);
  const occupato = crea.isPending || aggiorna.isPending || token.isPending || elimina.isPending;
  const errore = crea.error ?? aggiorna.error ?? token.error ?? elimina.error;
  // L'errore di un'operazione sparisce quando se ne prova un'altra.
  const apri = (id: number, azione: Azione) => {
    [crea, aggiorna, token, elimina].forEach((m) => m.reset());
    setAperto({ id, azione });
  };
  const chiudi = () => setAperto(null);

  const aggiungi = (e: FormEvent) => {
    e.preventDefault();
    [aggiorna, token, elimina].forEach((m) => m.reset());
    crea.mutate(
      { nome: nome.trim(), ruolo: nuovoRuolo },
      {
        onSuccess: ({ data }) => {
          setConsegna(data);
          setNome("");
          setNuovoRuolo("base");
        },
      },
    );
  };
  const rigenera = (id: number) =>
    token.mutate(id, {
      onSuccess: ({ data }) => {
        setConsegna(data);
        chiudi();
      },
    });

  return (
    <Pagina titolo="Redattori">
      <div className="grid gap-x-12 gap-y-12 xl:grid-cols-[minmax(0,1fr)_20rem] items-start">
      <div className="space-y-6 min-w-0">
        {consegna && <Consegna key={consegna.token} dati={consegna} onChiudi={() => setConsegna(null)} />}
        {errore && <Errore errore={errore} testo="Operazione non riuscita" />}
        {redattori.isPending && <Attesa testo="Caricamento dei redattori" />}
        {redattori.isError && <Errore errore={redattori.error} testo="Impossibile caricare i redattori" />}
        {redattori.data && (
          <ul className="border-t border-border-strong">
            {redattori.data.data.map((r) => (
              <li key={r.id} className="py-4 border-b border-border-base">
                {aperto?.id === r.id && aperto.azione === "modifica" ? (
                  <Modifica
                    redattore={r}
                    sonoIo={r.id === io?.id}
                    occupato={occupato}
                    onAnnulla={chiudi}
                    onSalva={(patch) => aggiorna.mutate({ id: r.id, ...patch }, { onSuccess: chiudi })}
                  />
                ) : (
                  <Riga redattore={r} sonoIo={r.id === io?.id} occupato={occupato} onApri={(azione) => apri(r.id, azione)} />
                )}
                {aperto?.id === r.id && aperto.azione === "token" && (
                  <Conferma
                    testo={
                      r.attivo
                        ? `Il token attuale di ${r.nome} smette subito di valere. Quello nuovo va consegnato di persona o in modo riservato.`
                        : `${r.nome} torna ad accedere con un token nuovo.`
                    }
                    azione={r.attivo ? "Crea il token nuovo" : "Riattiva con un token nuovo"}
                    occupato={occupato}
                    onSi={() => rigenera(r.id)}
                    onNo={chiudi}
                  />
                )}
                {aperto?.id === r.id && aperto.azione === "sospendi" && (
                  <Conferma
                    testo={`${r.nome} perde subito l'accesso al pannello. Il suo lavoro resta nel registro e puoi riattivarlo quando vuoi.`}
                    azione={`Sospendi ${r.nome}`}
                    occupato={occupato}
                    onSi={() => aggiorna.mutate({ id: r.id, attivo: false }, { onSuccess: chiudi })}
                    onNo={chiudi}
                  />
                )}
                {aperto?.id === r.id && aperto.azione === "elimina" && (
                  <Conferma
                    testo={`${r.nome} sparisce dall'elenco e non può più accedere. Non si può annullare.`}
                    azione={`Elimina ${r.nome}`}
                    occupato={occupato}
                    onSi={() =>
                      elimina.mutate(r.id, {
                        onSuccess: () => {
                          chiudi();
                          setConsegna((c) => (c?.redattore.id === r.id ? null : c));
                        },
                      })
                    }
                    onNo={chiudi}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <Sezione
        titolo="Aggiungi un redattore"
        nota="Un redattore decide le segnalazioni e corregge i dati. Un admin può anche gestire gli accessi e il sistema."
      >
        <form onSubmit={aggiungi} className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_11rem_auto] xl:grid-cols-1 items-end">
          <div>
            <label htmlFor="nuovo-nome" className={etichetta}>
              Nome e cognome
            </label>
            <input
              id="nuovo-nome"
              required
              maxLength={NOME_REDATTORE_MAX}
              autoComplete="off"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className={`${campo} min-h-11`}
            />
          </div>
          <div>
            <label htmlFor="nuovo-ruolo" className={etichetta}>
              Ruolo
            </label>
            <SceltaRuolo id="nuovo-ruolo" valore={nuovoRuolo} onCambia={setNuovoRuolo} />
          </div>
          <button type="submit" disabled={occupato || !nome.trim()} className={pulsantePieno}>
            {crea.isPending ? "Creazione in corso…" : "Aggiungi"}
          </button>
        </form>
      </Sezione>
      </div>

      {redattori.data && (
        <Sezione titolo="Storia degli accessi">
          {redattori.data.storia.length === 0 ? (
            <p className="text-text-accent">Qui compaiono gli accessi creati, sospesi o modificati dal pannello.</p>
          ) : (
            <ol className="border-t border-border-strong text-sm">
              {redattori.data.storia.map((o) => (
                <li key={o.id} className="grid sm:grid-cols-[minmax(0,1fr)_auto] gap-x-6 py-2.5 border-b border-border-base">
                  <span className="text-text-main">
                    <span className="font-semibold">{o.redattore}</span>. {operazione(o)}
                  </span>
                  <span className="text-text-accent">
                    {o.autore ?? "Autore non più in elenco"}, {giornoEOra(o.created_at)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </Sezione>
      )}
    </Pagina>
  );
}

interface RigaProps {
  redattore: RedattoreRiga;
  sonoIo: boolean;
  occupato: boolean;
  onApri: (azione: Azione) => void;
}

function Riga({ redattore: r, sonoIo, occupato, onApri }: RigaProps) {
  const pulsante = (azione: Azione, testo: string) => (
    <button type="button" aria-label={`${testo}: ${r.nome}`} disabled={occupato} onClick={() => onApri(azione)} className={pulsanteVuoto}>
      {testo}
    </button>
  );
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-72">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className={`text-lg font-semibold break-words min-w-0 ${r.attivo ? "text-text-main" : "text-text-accent"}`}>{r.nome}</span>
          {r.ruolo === "admin" && <span className="px-2 py-0.5 rounded-ui bg-bg-subtle text-xs font-semibold text-accent-strong">Admin</span>}
          {!r.attivo && <span className="px-2 py-0.5 rounded-ui border border-border-strong text-xs font-semibold text-text-accent">Sospeso</span>}
          {sonoIo && <span className="text-sm text-text-accent">sei tu</span>}
        </p>
        <p className="mt-0.5 text-sm text-text-accent">
          {r.ultimo_accesso ? `Ultimo accesso ${giornoEOra(r.ultimo_accesso)}` : "Nessun accesso registrato"}
          <br />
          {r.decisioni} {r.decisioni === 1 ? "decisione" : "decisioni"}, {r.correzioni} {r.correzioni === 1 ? "dato corretto" : "dati corretti"} dal {giorno(r.created_at)}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {r.attivo && pulsante("modifica", "Modifica")}
        {pulsante("token", r.attivo ? "Nuovo token" : "Riattiva")}
        {r.attivo && !sonoIo && pulsante("sospendi", "Sospendi")}
        {r.eliminabile && !sonoIo && pulsante("elimina", "Elimina")}
      </div>
    </div>
  );
}

interface ConfermaProps {
  testo: string;
  azione: string;
  occupato: boolean;
  onSi: () => void;
  onNo: () => void;
}

const Conferma = ({ testo, azione, occupato, onSi, onNo }: ConfermaProps) => (
  <div role="group" aria-label="Conferma" className="mt-4 p-4 rounded-ui bg-bg-subtle">
    <p role="alert" className="text-text-main max-w-[65ch]">
      {testo}
    </p>
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" autoFocus disabled={occupato} onClick={onSi} className={pulsantePieno}>
        {azione}
      </button>
      <button type="button" onClick={onNo} className={pulsanteVuoto}>
        Annulla
      </button>
    </div>
  </div>
);

function Consegna({ dati: { redattore, token }, onChiudi }: { dati: RedattoreConToken; onChiudi: () => void }) {
  const [copiato, setCopiato] = useState<boolean | null>(null);
  const copia = () =>
    navigator.clipboard.writeText(token).then(
      () => setCopiato(true),
      () => setCopiato(false),
    );
  return (
    <section role="status" className="bg-bg-card border border-primary rounded-ui p-4 sm:p-5 space-y-3">
      <h2 className="text-lg font-serif font-semibold text-accent-strong">Token di {redattore.nome}</h2>
      <p className="text-text-main max-w-[65ch]">Si vede solo ora: dopo averlo chiuso va creato di nuovo. Consegnalo di persona o in modo riservato, non per email.</p>
      <code className="block p-3 rounded-ui bg-bg-subtle text-text-main break-all select-all">{token}</code>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => void copia()} className={`${pulsantePieno} inline-flex items-center gap-2`}>
          {copiato ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
          {copiato ? "Copiato" : "Copia il token"}
        </button>
        <button type="button" onClick={onChiudi} className={pulsanteVuoto}>
          Ho finito, nascondi
        </button>
        {copiato === false && <span className="text-sm text-text-symbols">Copia non riuscita: seleziona il testo.</span>}
      </div>
    </section>
  );
}

interface ModificaProps {
  redattore: RedattoreRiga;
  sonoIo: boolean;
  occupato: boolean;
  onAnnulla: () => void;
  onSalva: (patch: { nome: string; ruolo: Ruolo }) => void;
}

function Modifica({ redattore, sonoIo, occupato, onAnnulla, onSalva }: ModificaProps) {
  const [nome, setNome] = useState(redattore.nome);
  const [ruoloScelto, setRuolo] = useState(redattore.ruolo);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSalva({ nome: nome.trim(), ruolo: ruoloScelto });
      }}
      className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_11rem_auto_auto] items-end"
    >
      <div>
        <label htmlFor="modifica-nome" className={etichetta}>
          Nome e cognome
        </label>
        <input id="modifica-nome" required maxLength={NOME_REDATTORE_MAX} value={nome} onChange={(e) => setNome(e.target.value)} className={`${campo} min-h-11`} />
      </div>
      <div>
        <label htmlFor="modifica-ruolo" className={etichetta}>
          Ruolo
        </label>
        <SceltaRuolo id="modifica-ruolo" valore={ruoloScelto} onCambia={setRuolo} bloccato={sonoIo} />
      </div>
      <button type="submit" disabled={occupato || !nome.trim()} className={pulsantePieno}>
        Salva
      </button>
      <button type="button" onClick={onAnnulla} className={pulsanteVuoto}>
        Annulla
      </button>
      {sonoIo && <p className="sm:col-span-4 text-sm text-text-accent">Il tuo ruolo può cambiarlo solo un altro admin.</p>}
    </form>
  );
}
