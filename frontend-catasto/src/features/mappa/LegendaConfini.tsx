import type { ReactNode } from "react";
import { useT } from "../../i18n";
import { legendaConfiniMessages } from "./LegendaConfini.messages";
import { RIGATURA, type DatiCitta } from "./lib/zone";

/** I segni sono quelli della carta, chiara in entrambi i temi. */
const Voce = ({ campione, children }: { campione: ReactNode; children: string }) => (
  <p className="flex items-center gap-2">
    <svg viewBox="0 0 36 16" width="38" height="18" aria-hidden="true" className="flex-shrink-0 border border-text-main/40">
      {campione}
    </svg>
    {children}
  </p>
);

const dueZone = (
  <>
    <rect width="36" height="8" fill="#93a7c4" />
    <rect y="8" width="36" height="8" fill="#d0a28d" />
    <path d="M0 8H36" stroke="#ffffff" strokeWidth="2" />
  </>
);

interface Props {
  tipo: DatiCitta["tipo"] | "quartiere";
  /** La città ha una zona che il catasto non registra. */
  conRigata?: boolean;
}

/** Legenda dei confini, in basso a sinistra sulla mappa. */
export default function LegendaConfini({ tipo, conRigata }: Props) {
  const t = useT(legendaConfiniMessages);
  const titolo = t(`title_${tipo}`);
  return (
    <section aria-label={titolo} className="absolute left-3 bottom-3 z-[500] px-3 py-2 flex flex-col gap-1 bg-bg-card/95 border border-border-base rounded-lg shadow-md text-xs text-text-main">
      <h3 className="text-sm font-semibold">{titolo}</h3>
      <Voce campione={dueZone}>{t(tipo === "quartiere" ? "walls" : "described")}</Voce>
      <Voce
        campione={
          <>
            {dueZone}
            <path d="M0 8H36" stroke="#1c1b18" strokeWidth="1.5" strokeDasharray="4 5" />
          </>
        }
      >
        {t("approximate")}
      </Voce>
      {conRigata && <Voce campione={<rect width="36" height="16" fill={`url(#${RIGATURA})`} />}>{t("notRecorded")}</Voce>}
    </section>
  );
}
