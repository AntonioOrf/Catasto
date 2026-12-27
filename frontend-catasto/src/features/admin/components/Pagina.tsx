import { useId, type ReactNode } from "react";
import { userMessage } from "../../../api/client";

/** Cornice comune alle sezioni del pannello: titolo, comandi a destra, contenuto che scorre. */
export const Pagina = ({ titolo, comandi, stretta, children }: { titolo: string; comandi?: ReactNode; stretta?: boolean; children: ReactNode }) => (
  <main className="flex-1 min-h-0 min-w-0 relative overflow-y-auto">
    <div className={`px-4 py-5 sm:px-8 sm:py-8 ${stretta ? "max-w-4xl" : "max-w-7xl"}`}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 mb-8">
        <h1 className="text-3xl font-serif font-semibold text-accent-strong">{titolo}</h1>
        {comandi}
      </div>
      <div className="space-y-14">{children}</div>
    </div>
  </main>
);

export function Sezione({ titolo, nota, children }: { titolo: string; nota?: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="text-xl font-serif font-semibold text-accent-strong">
        {titolo}
      </h2>
      {nota && <p className="mt-1 text-sm text-text-accent max-w-[70ch]">{nota}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export const Errore = ({ errore, testo }: { errore: unknown; testo: string }) => (
  <p role="alert" className="text-text-symbols">
    {userMessage(errore, testo)}
  </p>
);

/** Righe grigie al posto del contenuto in arrivo. */
export const Attesa = ({ testo, righe = 5 }: { testo: string; righe?: number }) => (
  <div role="status" className="space-y-3">
    <span className="sr-only">{testo}</span>
    {Array.from({ length: righe }, (_, i) => (
      <div key={i} className="h-10 rounded-ui bg-bg-subtle animate-pulse" />
    ))}
  </div>
);
