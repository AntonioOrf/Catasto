import { conSigla, etichettaCampo, TIPO_SEGNALAZIONE_LABELS, type SegnalazioneRiga } from "@catasto/shared";
import { giorno, oggetto } from "../testi";

interface VoceElencoProps {
  segnalazione: SegnalazioneRiga;
  aperta: boolean;
  onApri: () => void;
}

export default function VoceElenco({ segnalazione: s, aperta, onApri }: VoceElencoProps) {
  const campo = s.campo ? ` · ${etichettaCampo(s.campo)}` : "";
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
          <span className={`font-semibold truncate ${aperta ? "text-primary" : "text-text-main"}`}>{oggetto(s)}</span>
          <span className="text-xs text-text-accent whitespace-nowrap tabular-nums">{giorno(s.created_at)}</span>
        </span>
        <span className="block text-sm text-text-main truncate">{s.valore_proposto ? conSigla(s.campo, s.valore_proposto) : s.note}</span>
        <span className="flex items-baseline justify-between gap-3 text-xs text-text-accent">
          <span className="truncate">
            {TIPO_SEGNALAZIONE_LABELS[s.tipo]}
            {campo}
          </span>
          {s.copie > 0 && <span className="font-semibold text-gold whitespace-nowrap">{s.copie + 1} uguali</span>}
        </span>
      </button>
    </li>
  );
}
