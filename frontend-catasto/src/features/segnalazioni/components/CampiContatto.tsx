import { X } from "lucide-react";
import { SEGNALAZIONE_LIMITS } from "@catasto/shared";
import { useT } from "../../../i18n";
import type { Immagine } from "../lib/useImmagine";
import { contattoMessages } from "./contatto.messages";

interface CampiContattoProps {
  idPrefix: string;
  email: string;
  onEmail: (email: string) => void;
  /** Mostra l'errore sotto il campo, per i moduli senza la convalida del browser. */
  emailErrata?: boolean;
  immagine: Immagine;
  labelClasses: string;
  inputClasses: string;
}

/** Immagine facoltativa ed email obbligatoria: uguali nei due moduli di segnalazione. */
export default function CampiContatto({ idPrefix, email, onEmail, emailErrata, immagine, labelClasses, inputClasses }: CampiContattoProps) {
  const t = useT(contattoMessages);
  return (
    <>
      <div>
        <label htmlFor={`${idPrefix}-immagine`} className={labelClasses}>{t("image")}</label>
        {immagine.dataUrl ? (
          <div className="flex items-start gap-3">
            <img
              src={immagine.dataUrl}
              alt={t("imagePreview")}
              className="max-h-40 max-w-[60%] object-contain rounded-ui border border-border-base"
            />
            <button
              type="button"
              onClick={immagine.togli}
              className="min-h-11 inline-flex items-center gap-1.5 text-sm font-medium text-text-accent hover:text-accent cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              {t("imageRemove")}
            </button>
          </div>
        ) : (
          <>
            <input
              id={`${idPrefix}-immagine`}
              type="file"
              accept="image/*"
              disabled={immagine.inCorso}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void immagine.scegli(file);
              }}
              aria-describedby={`${idPrefix}-immagine-hint`}
              className={`${inputClasses} file:mr-3 file:border-0 file:bg-transparent file:font-semibold file:text-primary cursor-pointer`}
            />
            <p
              id={`${idPrefix}-immagine-hint`}
              role="status"
              className={`mt-1 text-xs ${immagine.errore ? "text-red-600 dark:text-red-400" : "text-text-accent"}`}
            >
              {immagine.inCorso
                ? t("imageWorking")
                : immagine.errore
                  ? t(immagine.errore === "peso" ? "imageErrorPeso" : "imageErrorFormato")
                  : t("imageHint")}
            </p>
          </>
        )}
      </div>

      <div>
        <label htmlFor={`${idPrefix}-email`} className={labelClasses}>{t("email")}</label>
        <input
          id={`${idPrefix}-email`}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => onEmail(e.target.value)}
          maxLength={SEGNALAZIONE_LIMITS.email}
          aria-invalid={emailErrata}
          aria-describedby={`${idPrefix}-email-privacy`}
          className={inputClasses}
        />
        {emailErrata && <p role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">{t("emailInvalid")}</p>}
        <p id={`${idPrefix}-email-privacy`} className="mt-1 text-xs text-text-accent">{t("privacy")}</p>
      </div>
    </>
  );
}
