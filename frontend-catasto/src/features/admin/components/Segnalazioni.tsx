import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  STATI_SEGNALAZIONE,
  STATO_SEGNALAZIONE_LABELS,
  TIPI_SEGNALAZIONE,
  TIPO_SEGNALAZIONE_LABELS,
  type StatoSegnalazione,
  type TipoSegnalazione,
} from "@catasto/shared";
import { userMessage } from "../../../api/client";
import Spinner from "../../../components/common/Spinner";
import Tabs from "../../../components/common/Tabs";
import { tabIds } from "../../../components/common/tab-ids";
import { useDebouncedValue } from "../../../hooks/useDebouncedValue";
import Pagination from "../../catasto/components/Pagination";
import { useElenco } from "../api";
import { prossima } from "../prossima";
import { campo, pulsanteVuoto } from "../stili";
import Dettaglio from "./Dettaglio";
import VoceElenco from "./VoceElenco";

const uno = <T extends string>(valori: readonly T[], valore: string | null): T | null =>
  valori.find((v) => v === valore) ?? null;
const intero = (valore: string | null): number | null => (/^\d{1,10}$/.test(valore ?? "") ? Number(valore) : null);

/** Filtri e segnalazione aperta stanno nell'indirizzo: si ricarica o si condivide senza perdere il punto. */
export default function Segnalazioni() {
  const [params, setParams] = useSearchParams();
  const stato: StatoSegnalazione = uno(STATI_SEGNALAZIONE, params.get("stato")) ?? "nuova";
  const tipo: TipoSegnalazione | null = uno(TIPI_SEGNALAZIONE, params.get("tipo"));
  const q = params.get("q") ?? "";
  const page = intero(params.get("page")) || 1;
  const id = intero(params.get("id"));

  const cambia = (nuovi: Record<string, string | null>, replace = false) =>
    setParams(
      (attuali) => {
        const next = new URLSearchParams(attuali);
        for (const [k, v] of Object.entries(nuovi)) {
          if (v) next.set(k, v);
          else next.delete(k);
        }
        return next;
      },
      { replace },
    );

  const [testo, setTesto] = useState(q);
  const cercato = useDebouncedValue(testo.trim(), 300);
  useEffect(() => {
    if (cercato !== q) cambia({ q: cercato, page: null }, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- parte solo da ciò che si scrive
  }, [cercato]);

  const elenco = useElenco({ stato, tipo, q, page });
  const righe = elenco.data?.data ?? [];
  const conteggi = elenco.data?.conteggi;
  const pagine = elenco.data?.pagination.totalPages ?? 0;

  // L'ultima pagina può svuotarsi decidendo: si torna all'ultima che esiste.
  useEffect(() => {
    if (!elenco.isPlaceholderData && elenco.isSuccess && page > 1 && page > pagine) {
      cambia({ page: pagine > 1 ? String(pagine) : null }, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `cambia` è nuova a ogni render
  }, [elenco.isPlaceholderData, elenco.isSuccess, page, pagine]);

  const idPannello = tabIds("segnalazioni", stato);

  return (
    <main className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[24rem_1fr]">
      <section
        aria-label="Elenco"
        className={`lg:flex flex-col min-h-0 border-r border-border-base bg-bg-sidebar ${id ? "hidden" : "flex"}`}
      >
        <div className="border-b border-border-base">
          <Tabs
            idPrefix="segnalazioni"
            label="Stato delle segnalazioni"
            tabs={STATI_SEGNALAZIONE.map((key) => ({
              key,
              label: `${STATO_SEGNALAZIONE_LABELS[key]}${conteggi ? ` ${conteggi[key]}` : ""}`,
            }))}
            selected={stato}
            onSelect={(key) => cambia({ stato: key, page: null, id: null })}
          />
        </div>
        <div className="grid gap-2 p-3 border-b border-border-base">
          <input
            type="search"
            aria-label="Cerca nelle segnalazioni"
            placeholder="Nome, segnatura, numero…"
            value={testo}
            onChange={(e) => setTesto(e.target.value)}
            className={campo}
          />
          <select
            aria-label="Tipo di segnalazione"
            value={tipo ?? ""}
            onChange={(e) => cambia({ tipo: e.target.value, page: null })}
            className={campo}
          >
            <option value="">Tutti i tipi</option>
            {TIPI_SEGNALAZIONE.map((t) => (
              <option key={t} value={t}>
                {TIPO_SEGNALAZIONE_LABELS[t]}
              </option>
            ))}
          </select>
        </div>
        <div role="tabpanel" id={idPannello.panel} aria-labelledby={idPannello.tab} className="flex-1 min-h-0 overflow-y-auto">
          {elenco.isPending && <Spinner label="Caricamento delle segnalazioni" className="h-8 w-8 m-6" />}
          {elenco.isError && (
            <p role="alert" className="m-4 text-text-symbols">
              {userMessage(elenco.error, "Impossibile caricare le segnalazioni")}
            </p>
          )}
          {elenco.isSuccess && righe.length === 0 && (
            <p className="m-4 text-text-accent">
              {q || tipo ? "Nessuna segnalazione con questi filtri." : "Nessuna segnalazione in questo stato."}
            </p>
          )}
          <ul>
            {righe.map((s) => (
              <VoceElenco key={s.id} segnalazione={s} aperta={s.id === id} onApri={() => cambia({ id: String(s.id) })} />
            ))}
          </ul>
        </div>
        {pagine > 1 && (
          <Pagination
            page={page}
            totalPages={pagine}
            loading={elenco.isFetching}
            handlePageChange={(p) => cambia({ page: p > 1 ? String(p) : null })}
          />
        )}
      </section>

      <section aria-label="Dettaglio" className={`lg:block min-h-0 overflow-y-auto ${id ? "" : "hidden"}`}>
        {id ? (
          <>
            <button type="button" onClick={() => cambia({ id: null })} className={`${pulsanteVuoto} lg:hidden m-4 mb-0`}>
              ‹ Elenco
            </button>
            <Dettaglio
              key={id}
              id={id}
              onDecisa={(decisa, chiuse) => {
                const successiva = prossima(righe.map((r) => r.id), decisa, chiuse);
                cambia({ id: successiva ? String(successiva) : null });
              }}
            />
          </>
        ) : (
          <p className="p-6 text-text-accent">Scegli una segnalazione dall'elenco.</p>
        )}
      </section>
    </main>
  );
}
