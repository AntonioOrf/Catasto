import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BarChart3, Inbox, LogOut, Moon, Server, Sun, UsersRound, type LucideIcon } from "lucide-react";
import { RUOLO_LABELS, type Ruolo } from "@catasto/shared";
import { userMessage } from "../api/client";
import Spinner from "../components/common/Spinner";
import { useEsci, useSessione } from "../features/admin/api";
import Accesso from "../features/admin/components/Accesso";
import Redattori from "../features/admin/components/Redattori";
import Segnalazioni from "../features/admin/components/Segnalazioni";
import Sistema from "../features/admin/components/Sistema";
import Statistiche from "../features/admin/components/Statistiche";
import useDarkMode from "../hooks/useDarkMode";

/** Il server nega comunque ai redattori base le rotte degli admin: qui si evita solo di mostrarle. */
const SEZIONI: { chiave: string; nome: string; icona: LucideIcon; contenuto: () => React.JSX.Element; ruolo?: Ruolo }[] = [
  { chiave: "segnalazioni", nome: "Segnalazioni", icona: Inbox, contenuto: Segnalazioni },
  { chiave: "statistiche", nome: "Statistiche", icona: BarChart3, contenuto: Statistiche },
  { chiave: "redattori", nome: "Redattori", icona: UsersRound, contenuto: Redattori, ruolo: "admin" },
  { chiave: "sistema", nome: "Sistema", icona: Server, contenuto: Sistema, ruolo: "admin" },
];

const azione =
  "min-h-11 min-w-11 px-2 inline-flex items-center justify-center gap-1.5 rounded-ui whitespace-nowrap hover:bg-bg-header-accent focus-visible:outline-text-inverted transition-colors cursor-pointer disabled:opacity-50";

/** Pannello della redazione: solo in italiano e senza collegamenti dal sito pubblico. */
export default function AdminPage() {
  const sessione = useSessione();
  const esci = useEsci();
  const [tema, setTema] = useDarkMode();
  const [params] = useSearchParams();
  const sezioni = SEZIONI.filter((s) => !s.ruolo || s.ruolo === sessione.data?.ruolo);
  const aperta = sezioni.find((s) => s.chiave === params.get("sezione")) ?? sezioni[0];
  const Contenuto = aperta.contenuto;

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
      <header className="flex items-center justify-between gap-3 px-4 min-h-14 bg-bg-header text-text-inverted">
        <span className="font-serif text-lg font-semibold whitespace-nowrap">
          Catasto 1427 <span className="hidden sm:inline font-normal opacity-80">Redazione</span>
        </span>
        <span className="flex items-center gap-1 text-sm min-w-0">
          {sessione.data && (
            <span className="hidden md:block mr-3 text-right leading-tight truncate">
              <span className="block font-semibold truncate">{sessione.data.nome}</span>
              <span className="block text-xs opacity-80">{RUOLO_LABELS[sessione.data.ruolo]}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setTema(tema === "dark" ? "light" : "dark")}
            aria-label={tema === "dark" ? "Passa al tema chiaro" : "Passa al tema scuro"}
            className={azione}
          >
            {tema === "dark" ? <Sun className="size-[18px]" aria-hidden="true" /> : <Moon className="size-[18px]" aria-hidden="true" />}
          </button>
          {sessione.data && (
            <>
              <Link to="/" className={azione}>
                Vai al sito
              </Link>
              <button type="button" onClick={() => esci.mutate()} disabled={esci.isPending} className={azione}>
                <LogOut className="size-[18px]" aria-hidden="true" />
                Esci
              </button>
            </>
          )}
        </span>
      </header>
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row">
        {sessione.data && (
          <nav
            aria-label="Sezioni del pannello"
            className="flex lg:flex-col shrink-0 lg:w-24 lg:gap-1 lg:p-2 border-b lg:border-b-0 lg:border-r border-border-base bg-bg-sidebar"
          >
            {sezioni.map((s) => (
              <Link
                key={s.chiave}
                to={s === sezioni[0] ? "/admin" : `/admin?sezione=${s.chiave}`}
                aria-current={s === aperta ? "page" : undefined}
                className={`flex-1 lg:flex-none min-w-0 min-h-14 lg:min-h-16 px-1 flex flex-col items-center justify-center gap-1 rounded-ui text-xs font-semibold transition-colors ${
                  s === aperta ? "bg-primary text-on-primary" : "text-text-accent hover:bg-item-hover hover:text-text-main"
                }`}
              >
                <s.icona className="size-5" strokeWidth={1.75} aria-hidden="true" />
                {s.nome}
              </Link>
            ))}
          </nav>
        )}
      {sessione.isPending ? (
        <Spinner label="Verifica dell'accesso" className="h-10 w-10 m-8" />
      ) : sessione.isError ? (
        <p role="alert" className="m-6 text-text-symbols">
          {userMessage(sessione.error, "Impossibile verificare l'accesso")}
        </p>
      ) : sessione.data ? (
        <Contenuto />
      ) : (
        <Accesso />
      )}
      </div>
    </div>
  );
}
