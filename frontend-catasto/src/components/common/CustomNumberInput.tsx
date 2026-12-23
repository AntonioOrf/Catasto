import { ChevronUp, ChevronDown } from "lucide-react";
import { useT } from "../../i18n";
import { customNumberInputMessages } from "./CustomNumberInput.messages";

interface CustomNumberInputProps {
  value: string;
  /** Riceve il valore come stringa; "" = campo vuoto. */
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  placeholder?: string;
  className?: string;
  id?: string;
  ariaLabel?: string;
}

const clamp = (value: number, min?: number, max?: number) =>
  Math.min(max ?? Infinity, Math.max(min ?? -Infinity, value));

export default function CustomNumberInput({
  value,
  onChange,
  min,
  max,
  placeholder,
  className = "",
  id,
  ariaLabel,
}: CustomNumberInputProps) {
  const t = useT(customNumberInputMessages);
  const step = (delta: number) => {
    const current = Number(value);
    const base = value === "" || !Number.isFinite(current) ? (min ?? 0) - delta : current;
    onChange(String(clamp(base + delta, min, max)));
  };

  const stepButtonClasses =
    "flex-1 px-1.5 hover:bg-item-hover hover:text-primary text-text-accent transition-colors flex items-center justify-center cursor-pointer";

  return (
    <div className={`relative flex items-center border border-border-strong bg-bg-card text-text-main rounded-ui overflow-hidden hover:border-primary/70 focus-within:ring-2 focus-within:ring-primary/35 focus-within:border-primary transition-colors ${className}`}>
      <input
        id={id}
        aria-label={ariaLabel}
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        max={max}
        placeholder={placeholder}
        className="w-full min-h-11 pl-3 pr-8 py-2 bg-transparent border-none text-sm tabular-nums focus:outline-none focus:ring-0 text-text-main placeholder:text-text-accent appearance-none"
      />
      {/* Fuori dal Tab: da tastiera le frecce su/giù del campo fanno già lo stesso. */}
      <div className="absolute right-0 inset-y-0 flex flex-col border-l border-border-base">
        <button
          type="button"
          onClick={() => step(1)}
          aria-label={t("increase")}
          tabIndex={-1}
          className={`${stepButtonClasses} border-b border-border-base`}
        >
          <ChevronUp size={12} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label={t("decrease")}
          tabIndex={-1}
          className={stepButtonClasses}
        >
          <ChevronDown size={12} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
