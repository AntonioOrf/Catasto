import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { DIRETTO, PAGINE_CONTATE } from "@catasto/shared";
import { getLang } from "../../i18n/language";
import { conta } from "./conta";

let visitaContata = false;

/** Dominio da cui si arriva, senza il resto dell'indirizzo; null se si era già sul sito. */
export function provenienza(referrer: string, qui: string): string | null {
  try {
    const { hostname } = new URL(referrer);
    return hostname === qui ? null : hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return DIRETTO;
  }
}

/** Ricaricare o tornare indietro non è una visita nuova. */
const paginaNuova = () => {
  const [nav] = performance.getEntriesByType?.("navigation") ?? [];
  return !nav || (nav as PerformanceNavigationTiming).type === "navigate";
};

/** Conta le pagine pubbliche aperte e, alla prima, la visita. */
export function useContaPagine(): void {
  const { pathname } = useLocation();
  useEffect(() => {
    const pagina = pathname.replace(/(.)\/+$/, "$1");
    if (!Object.hasOwn(PAGINE_CONTATE, pagina)) return;
    if (!visitaContata) {
      visitaContata = true;
      const da = provenienza(document.referrer, window.location.hostname);
      if (da && paginaNuova()) {
        conta("visita");
        conta("lingua", getLang());
        conta("dispositivo", window.innerWidth < 768 ? "telefono" : "computer");
        conta("provenienza", da);
      }
    }
    conta("pagina", pagina);
  }, [pathname]);
}
