import { lazy, Suspense, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useRedattore } from "../api";
import type { SegnalazioneDaCorreggere } from "./ModificaFuocoModal";

const ModificaFuocoModal = lazy(() => import("./ModificaFuocoModal"));

interface ModificaFuocoProps {
  idFuoco: number;
  /** Da una segnalazione: il campo parte con il valore proposto. */
  segnalazione?: SegnalazioneDaCorreggere;
  className: string;
  children: ReactNode;
}

/** Pulsante per correggere un fuoco: esiste solo per chi è collegato alla redazione. */
export default function ModificaFuoco({ idFuoco, segnalazione, className, children }: ModificaFuocoProps) {
  const redattore = useRedattore();
  const [aperto, setAperto] = useState(false);
  if (!redattore) return null;
  return (
    <>
      <button
        type="button"
        className={className}
        onClick={(e) => {
          e.stopPropagation();
          setAperto(true);
        }}
      >
        {children}
      </button>
      {/* Nel body: la scheda è un container CSS, che terrebbe dentro di sé una finestra `fixed`. */}
      {aperto &&
        createPortal(
          <div onClick={(e) => e.stopPropagation()}>
            <Suspense fallback={null}>
              <ModificaFuocoModal idFuoco={idFuoco} segnalazione={segnalazione} onClose={() => setAperto(false)} />
            </Suspense>
          </div>,
          document.body,
        )}
    </>
  );
}
