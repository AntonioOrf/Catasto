import { useId, useState, type ReactNode } from "react";
import type { Confronto } from "@catasto/shared";
import { numero, variazione, type Intervallo } from "../periodi";

export function Riquadro({ titolo, children }: { titolo: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="min-w-0 border-t border-border-strong pt-3">
      <h3 id={id} className="font-serif text-base font-semibold text-text-main mb-3">
        {titolo}
      </h3>
      {children}
    </section>
  );
}

export interface VoceRegistro {
  nome: string;
  valore: string;
  nota?: string;
  /** Presente solo se il periodo precedente è confrontabile. */
  confronto?: Confronto;
}

/** Cifre in colonna, come le partite di un registro: si leggono e si confrontano per riga. */
export const Registro = ({ voci }: { voci: VoceRegistro[] }) => (
  <dl className="border-t border-border-strong">
    {voci.map(({ nome, valore, nota, confronto }) => {
      const v = confronto && variazione(confronto);
      return (
        <div key={nome} className="flex items-baseline justify-between gap-4 py-2.5 border-b border-border-base">
          <dt className="text-text-main min-w-0">
            {nome}
            {nota && <span className="block text-xs text-text-accent">{nota}</span>}
          </dt>
          <dd className="text-right whitespace-nowrap">
            <span className="text-lg font-semibold text-text-main tabular-nums">{valore}</span>
            {v && (
              <span className="block text-xs text-text-accent tabular-nums">
                {v}
                <span className="sr-only"> sul periodo precedente</span>
              </span>
            )}
          </dd>
        </div>
      );
    })}
  </dl>
);

interface ColonneProps {
  /** Che cosa si conta, al plurale e in minuscolo. */
  unita: string;
  dati: Intervallo[];
  confronto?: Confronto;
}

/** Colonne nel tempo, una serie sola. Il valore di ogni colonna si legge passando sopra, da tastiera o in tabella. */
export function Colonne({ unita, dati, confronto }: ColonneProps) {
  const [attivo, setAttivo] = useState<number | null>(null);
  const max = Math.max(1, ...dati.map((d) => d.n));
  const scelto = attivo === null ? undefined : dati[attivo];
  const totale = dati.reduce((s, d) => s + d.n, 0);
  const v = confronto && variazione(confronto);
  const sposta = (passo: number) => setAttivo((a) => Math.min(dati.length - 1, Math.max(0, (a ?? (passo > 0 ? -1 : dati.length)) + passo)));
  return (
    <div className="min-w-0">
      <p className="flex flex-wrap items-baseline gap-x-2 mb-5" aria-live="polite">
        <span className="text-4xl font-semibold text-text-main tabular-nums">{numero(scelto?.n ?? totale)}</span>
        <span className="text-text-main">{unita}</span>
        <span className="text-sm text-text-accent">{scelto ? scelto.etichetta : v ? `${v} sul periodo precedente` : "nel periodo"}</span>
      </p>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 text-xs text-text-accent tabular-nums">
        <div className="flex flex-col justify-between items-end h-52 xl:h-80" aria-hidden="true">
          <span className="-mt-2">{numero(max)}</span>
          <span className="-mb-2">0</span>
        </div>
        <div
          role="img"
          tabIndex={0}
          aria-label={`Grafico: ${numero(totale)} ${unita}, al massimo ${numero(max)} per colonna. Con le frecce si leggono i valori.`}
          onKeyDown={(e) => {
            if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
            e.preventDefault();
            sposta(e.key === "ArrowRight" ? 1 : -1);
          }}
          onPointerLeave={() => setAttivo(null)}
          onBlur={() => setAttivo(null)}
          className="h-52 xl:h-80 flex items-end border-t border-t-border-base border-b border-b-border-strong"
        >
          {dati.map((d, i) => (
            <span key={d.chiave} onPointerEnter={() => setAttivo(i)} onPointerDown={() => setAttivo(i)} className="h-full flex-1 min-w-0 flex items-end px-px">
              <span
                className={`w-full max-w-8 mx-auto rounded-t-ui bg-chart-1 transition-opacity ${attivo === null || attivo === i ? "" : "opacity-40"}`}
                style={{ height: d.n ? `max(2px, ${(d.n / max) * 100}%)` : 0 }}
              />
            </span>
          ))}
        </div>
        <span />
        <div className="flex justify-between mt-1.5" aria-hidden="true">
          <span>{dati[0]?.etichetta}</span>
          <span>{dati.at(-1)?.etichetta}</span>
        </div>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer w-fit min-h-11 flex items-center text-primary font-semibold">Leggi i dati in tabella</summary>
        <table className="w-full max-w-md text-left">
          <thead>
            <tr className="border-b border-border-strong">
              <th scope="col" className="py-1.5">Quando</th>
              <th scope="col" className="py-1.5 text-right">Totale {unita}</th>
            </tr>
          </thead>
          <tbody>
            {dati.map((d) => (
              <tr key={d.chiave} className="border-b border-border-base">
                <th scope="row" className="py-1.5 font-normal">{d.etichetta}</th>
                <td className="py-1.5 text-right">{numero(d.n)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

export const Misura = ({ n, max }: { n: number; max: number }) => (
  <span aria-hidden="true" className="block h-1.5 rounded-ui bg-bg-subtle overflow-hidden">
    <span className="block h-full rounded-r-ui bg-chart-1" style={{ width: `${max > 0 ? (n / max) * 100 : 0}%` }} />
  </span>
);

export interface VoceBarra {
  nome: string;
  n: number;
}

/** Barre orizzontali con il valore scritto accanto; `max` assente = la voce più grande riempie la riga. */
export function Barre({ voci, max }: { voci: VoceBarra[]; max?: number }) {
  if (voci.length === 0) return <p className="text-sm text-text-accent">Nessun dato nel periodo.</p>;
  const pieno = max ?? Math.max(...voci.map((v) => v.n));
  return (
    <ul className="space-y-3">
      {voci.map((v) => (
        <li key={v.nome}>
          <span className="flex justify-between gap-3 text-sm mb-1 text-text-main">
            <span className="break-words min-w-0">{v.nome}</span>
            <span className="font-semibold tabular-nums">{numero(v.n)}</span>
          </span>
          <Misura n={v.n} max={pieno} />
        </li>
      ))}
    </ul>
  );
}
