import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useSistema, useSvuotaCache } from "../api";
import { pulsanteVuoto } from "../stili";
import { Attesa, Errore, Pagina, Sezione } from "./Pagina";

const Riga = ({ nome, ok = true, children }: { nome: string; ok?: boolean; children: ReactNode }) => (
  <div className="grid grid-cols-[auto_minmax(0,1fr)] sm:grid-cols-[auto_12rem_minmax(0,1fr)] gap-x-3 py-3 border-b border-border-base">
    {ok ? (
      <CheckCircle2 className="size-5 mt-0.5 text-text-accent" strokeWidth={1.75} aria-hidden="true" />
    ) : (
      <AlertCircle className="size-5 mt-0.5 text-text-symbols" strokeWidth={2} aria-hidden="true" />
    )}
    <dt className="font-semibold text-text-main break-words">{nome}</dt>
    <dd className="col-start-2 sm:col-start-3 text-text-main break-words">
      {!ok && <span className="font-semibold text-text-symbols">Da sistemare. </span>}
      {children}
    </dd>
  </div>
);

/** Stato del sito da cui si è collegati, solo per gli admin. Non mostra mai i valori delle variabili. */
export default function Sistema() {
  const { data, isPending, isError, error } = useSistema();
  const cache = useSvuotaCache();
  const s = data?.data;
  return (
    <Pagina titolo="Sistema" stretta>
      <Sezione titolo="Stato di questo sito" nota="Riguarda il sito da cui sei collegato: l'altro può avere una configurazione diversa.">
        {isPending && <Attesa testo="Lettura dello stato" righe={7} />}
        {isError && <Errore errore={error} testo="Impossibile leggere lo stato del sistema" />}
        {s && (
          <dl className="border-t border-border-strong">
            <Riga nome="Pubblicazione">
              {s.piattaforma}, versione {s.versione ?? "non indicata"}
            </Riga>
            <Riga nome="Database">
              {s.database.versione}, risponde in {s.database.risposta_ms} ms
            </Riga>
            <Riga nome="Migrazioni" ok={!s.migrazioni.mancanti?.length}>
              {s.migrazioni.applicate} applicate, ultima {s.migrazioni.ultima ?? "nessuna"}.{" "}
              {s.migrazioni.mancanti === null
                ? "Da qui non si può verificare se ne mancano: si vede dal server Docker."
                : s.migrazioni.mancanti.length > 0
                  ? `Mancano: ${s.migrazioni.mancanti.join(", ")}`
                  : "Nessuna mancante."}
            </Riga>
            {s.configurazione.map((c) => (
              <Riga key={c.nome} nome={c.nome} ok={c.ok}>
                {c.nota}
              </Riga>
            ))}
          </dl>
        )}
      </Sezione>
      <Sezione titolo="Cache" nota="Serve solo dopo una modifica fatta direttamente nel database: le correzioni dal pannello la svuotano già.">
        <button type="button" onClick={() => cache.mutate()} disabled={cache.isPending} className={pulsanteVuoto}>
          {cache.isPending ? "Svuotamento in corso…" : "Svuota la cache"}
        </button>
        <p role="status" className="mt-3 text-sm text-text-main">
          {cache.isSuccess && "Cache svuotata. L'altro sito si allinea entro 30 secondi."}
        </p>
        {cache.isError && <Errore errore={cache.error} testo="Cache non svuotata" />}
      </Sezione>
    </Pagina>
  );
}
