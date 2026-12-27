import { useEffect } from "react";
import { Link } from "react-router-dom";
import { userMessage } from "../api/client";
import Spinner from "../components/common/Spinner";
import { useEsci, useSessione } from "../features/admin/api";
import Accesso from "../features/admin/components/Accesso";
import Segnalazioni from "../features/admin/components/Segnalazioni";

/** Pannello della redazione: solo in italiano e senza collegamenti dal sito pubblico. */
export default function AdminPage() {
  const sessione = useSessione();
  const esci = useEsci();

  // Le intestazioni HTTP dicono già noindex: questo vale per chi le ignora.
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.append(meta);
    return () => meta.remove();
  }, []);

  return (
    <div lang="it" className="min-h-screen lg:h-screen flex flex-col bg-bg-main text-text-main">
      <header className="flex items-center justify-between gap-4 px-4 min-h-14 bg-bg-header text-text-inverted">
        <span className="font-serif text-lg font-semibold">Catasto 1427 · Redazione</span>
        {sessione.data && (
          <span className="flex items-center gap-4 text-sm">
            <span className="hidden sm:inline">{sessione.data.nome}</span>
            <Link to="/" className="min-h-11 px-2 inline-flex items-center underline underline-offset-4">
              Vai al sito
            </Link>
            <button
              type="button"
              onClick={() => esci.mutate()}
              disabled={esci.isPending}
              className="min-h-11 px-2 underline underline-offset-4 cursor-pointer"
            >
              Esci
            </button>
          </span>
        )}
      </header>
      {sessione.isPending ? (
        <Spinner label="Verifica dell'accesso" className="h-10 w-10 m-8" />
      ) : sessione.isError ? (
        <p role="alert" className="m-6 text-text-symbols">
          {userMessage(sessione.error, "Impossibile verificare l'accesso")}
        </p>
      ) : sessione.data ? (
        <Segnalazioni />
      ) : (
        <Accesso />
      )}
    </div>
  );
}
