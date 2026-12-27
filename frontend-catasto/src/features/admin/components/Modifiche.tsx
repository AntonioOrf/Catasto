import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { conSigla, etichettaCampo, type ModificaRiga } from "@catasto/shared";
import { urlFuoco } from "../../catasto/lib/url-fuoco";
import { pulsanteVuoto } from "../stili";
import { giorno, giornoEOra, provenienza } from "../testi";
import ModificaFuoco from "./ModificaFuoco";

const nomeFuoco = (m: ModificaRiga) => m.nome_fuoco || `Fuoco ${m.id_fuoco}`;
const valore = (m: ModificaRiga, v: string | null) => (v === null ? "vuoto" : conSigla(m.campo, v));

interface VoceModificaProps {
  modifica: ModificaRiga;
  aperta: boolean;
  onApri: () => void;
}

export function VoceModifica({ modifica: m, aperta, onApri }: VoceModificaProps) {
  return (
    <li>
      <button
        type="button"
        onClick={onApri}
        aria-current={aperta ? "true" : undefined}
        className={`w-full text-left px-4 py-3 border-b border-border-base transition-colors cursor-pointer ${
          aperta ? "bg-item-selected-open" : "hover:bg-item-hover"
        }`}
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className={`font-semibold truncate ${aperta ? "text-primary" : "text-text-main"}`}>{nomeFuoco(m)}</span>
          <span className="text-xs text-text-accent whitespace-nowrap tabular-nums">{giorno(m.created_at)}</span>
        </span>
        <span className="block text-sm text-text-main truncate">
          {etichettaCampo(m.campo)}: {valore(m, m.prima)} → {valore(m, m.dopo)}
        </span>
        <span className="flex items-baseline justify-between gap-3 text-xs text-text-accent">
          <span className="truncate">{m.redattore}</span>
          <span className="font-semibold whitespace-nowrap">{provenienza(m)}</span>
        </span>
      </button>
    </li>
  );
}

const Riga = ({ nome, children }: { nome: string; children: ReactNode }) => (
  <div className="grid sm:grid-cols-[11rem_1fr] gap-x-4 py-2.5 border-b border-border-base">
    <dt className="text-sm text-text-accent">{nome}</dt>
    <dd className="text-text-main break-words">{children}</dd>
  </div>
);

export function DettaglioModifica({ modifica: m }: { modifica: ModificaRiga }) {
  return (
    <article className="p-4 lg:p-6 max-w-3xl">
      <p className="text-sm text-text-accent">{provenienza(m)}</p>
      <h2 className="text-2xl font-serif text-accent-strong">{nomeFuoco(m)}</h2>
      <p className="text-sm text-text-accent">Fuoco {m.id_fuoco}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <ModificaFuoco idFuoco={m.id_fuoco} className={pulsanteVuoto}>
          Modifica i dati
        </ModificaFuoco>
        <Link to={urlFuoco(m.id_fuoco)} target="_blank" className={`${pulsanteVuoto} inline-flex items-center`}>
          Apri la scheda sul sito
        </Link>
      </div>
      <dl className="mt-5 border-t border-border-base">
        <Riga nome="Dato">{etichettaCampo(m.campo)}</Riga>
        <Riga nome="Prima">{valore(m, m.prima)}</Riga>
        <Riga nome="Dopo">
          <strong className="font-semibold">{valore(m, m.dopo)}</strong>
        </Riga>
        {m.redattore && <Riga nome="Redattore">{m.redattore}</Riga>}
        <Riga nome="Quando">{giornoEOra(m.created_at)}</Riga>
        {m.motivo && <Riga nome="Motivo o fonte">{m.motivo}</Riga>}
        {m.id_segnalazione !== null && (
          <Riga nome="Segnalazione">
            {/* Si apre anche se è già decisa: il dettaglio non dipende dalla colonna. */}
            <Link to={`/admin?id=${m.id_segnalazione}`} className="text-primary hover:underline underline-offset-4">
              Apri la #{m.id_segnalazione}
            </Link>
          </Riga>
        )}
      </dl>
    </article>
  );
}
