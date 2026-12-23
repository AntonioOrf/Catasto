import { useT } from "../../i18n";
import { legendaConfiniMessages } from "./LegendaConfini.messages";

/** Campione del confine su due zone vicine: gli stessi segni della carta, chiara in entrambi i temi. */
const Campione = ({ approssimato = false }: { approssimato?: boolean }) => (
  <svg viewBox="0 0 36 16" width="38" height="18" aria-hidden="true" className="flex-shrink-0 border border-text-main/40">
    <rect width="36" height="8" fill="#93a7c4" />
    <rect y="8" width="36" height="8" fill="#d0a28d" />
    <path d="M0 8H36" stroke="#ffffff" strokeWidth="2" />
    {approssimato && <path d="M0 8H36" stroke="#1c1b18" strokeWidth="1.5" strokeDasharray="4 5" />}
  </svg>
);

/** Legenda dei confini, in basso a sinistra sulla mappa. */
export default function LegendaConfini() {
  const t = useT(legendaConfiniMessages);
  return (
    <section aria-label={t("title")} className="absolute left-3 bottom-3 z-[500] px-3 py-2 flex flex-col gap-1 bg-bg-card/95 border border-border-base rounded-lg shadow-md text-xs text-text-main">
      <h3 className="text-sm font-semibold">{t("title")}</h3>
      <p className="flex items-center gap-2">
        <Campione />
        {t("described")}
      </p>
      <p className="flex items-center gap-2">
        <Campione approssimato />
        {t("approximate")}
      </p>
    </section>
  );
}
