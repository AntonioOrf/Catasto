import { conSigla, etichettaCampo, type SegnalazioneDettaglio } from "@catasto/shared";
import { urlImmagine } from "../api";
import { giornoEOra, oggetto } from "../testi";

interface CopieProps {
  s: SegnalazioneDettaglio;
  insieme: boolean;
  onInsieme: (insieme: boolean) => void;
}

/** Perché più segnalazioni stanno in una riga sola, e che cosa succede decidendo. */
export default function Copie({ s, insieme, onInsieme }: CopieProps) {
  const n = s.copie.length;
  const tutte = [{ id: s.id, created_at: s.created_at, email: s.email, note: null, immagine: false }, ...s.copie];
  return (
    <section aria-labelledby="copie-titolo">
      <h3 id="copie-titolo" className="text-base font-serif font-semibold text-accent-strong">
        {n + 1} segnalazioni uguali
      </h3>
      <p className="text-sm text-text-main">
        Riguardano tutte {oggetto(s)}
        {s.campo && `, ${etichettaCampo(s.campo).toLowerCase()}`}, e propongono lo stesso valore: {conSigla(s.campo, s.valore_proposto ?? "")}
      </p>
      <ol className="mt-2 max-h-56 overflow-y-auto text-sm text-text-accent">
        {tutte.map((c) => (
          <li key={c.id} className="py-1 border-b border-border-base last:border-b-0">
            #{c.id}, {giornoEOra(c.created_at)}
            {c.email && `, ${c.email}`}
            {c.id === s.id && ", questa"}
            {c.immagine && (
              <>
                ,{" "}
                <a href={urlImmagine(c.id)} target="_blank" rel="noreferrer" className="text-primary hover:underline underline-offset-4">
                  vedi l'immagine
                </a>
              </>
            )}
            {c.note && <span className="block text-text-main">{c.note}</span>}
          </li>
        ))}
      </ol>
      <label className="mt-3 flex items-start gap-2 text-sm text-text-main cursor-pointer">
        <input type="checkbox" checked={insieme} onChange={(e) => onInsieme(e.target.checked)} className="mt-1 accent-primary" />
        <span>
          Decidi per tutte
          <span className="block text-text-accent">
            {n === 1 ? "Accettando questa, l'altra viene respinta come copia." : `Accettando questa, le altre ${n} vengono respinte come copie.`}
          </span>
        </span>
      </label>
    </section>
  );
}
