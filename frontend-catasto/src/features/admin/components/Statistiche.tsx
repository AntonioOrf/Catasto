import { Link, useSearchParams } from "react-router-dom";
import { PERIODI, etichettaValore, type Confronto, type EventoSito, type Periodo, type Statistiche as Dati } from "@catasto/shared";
import { ArrowRight, Download } from "lucide-react";
import { saveBlob } from "../../catasto/lib/download";
import { useQualita, useStatistiche } from "../api";
import { confrontabile, durata, numero, raggruppa } from "../periodi";
import { pulsanteVuoto } from "../stili";
import { giorno } from "../testi";
import { Barre, Colonne, Misura, Registro, Riquadro, type VoceBarra } from "./Grafici";
import { Attesa, Errore, Pagina, Sezione } from "./Pagina";

const NOMI_PERIODI: Record<Periodo, string> = { 7: "7 giorni", 30: "30 giorni", 90: "90 giorni", 365: "1 anno" };
const VOCI_MAX = 8;

const quota = (n: number, totale: number) =>
  totale > 0 ? (n / totale).toLocaleString("it-IT", { style: "percent", maximumFractionDigits: 1 }) : "—";

function esportaCsv({ dal, al, sito }: Dati) {
  const righe = [
    ["giorno", "evento", "valore", "totale"],
    ...sito.serie.map((s) => [s.giorno, "visita", "", String(s.visite)]),
    ...sito.serie.filter((s) => s.visitatori > 0).map((s) => [s.giorno, "visitatore", "", String(s.visitatori)]),
    ...sito.totali
      .filter((t) => t.attuale > 0 && t.evento !== "visita" && t.evento !== "visitatore")
      .map((t) => [`${dal}/${al}`, t.evento, t.valore, String(t.attuale)]),
  ];
  // Eventi e valori vengono da un elenco chiuso o sono domini: niente virgolette da gestire.
  saveBlob(new Blob([`\uFEFF${righe.map((r) => r.join(";")).join("\r\n")}\r\n`], { type: "text/csv" }), `statistiche-${dal}-${al}.csv`);
}

/** Visite e utilizzo del sito, lavoro della redazione, completezza dei dati. */
export default function Statistiche() {
  const [params, setParams] = useSearchParams();
  const giorni = PERIODI.find((p) => String(p) === params.get("giorni")) ?? 30;
  const { data: risposta, isPending, isError, error, isPlaceholderData } = useStatistiche(giorni);

  return (
    <Pagina
      titolo="Statistiche"
      comandi={
        <div role="group" aria-label="Periodo" className="flex rounded-ui border border-border-strong overflow-hidden bg-bg-card">
          {PERIODI.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={p === giorni}
              onClick={() => setParams({ sezione: "statistiche", giorni: String(p) }, { replace: true })}
              className={`min-h-11 px-3 sm:px-4 text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:-outline-offset-4 ${
                p === giorni ? "bg-primary text-on-primary focus-visible:outline-on-primary" : "text-text-main hover:bg-item-hover"
              }`}
            >
              {NOMI_PERIODI[p]}
            </button>
          ))}
        </div>
      }
    >
      {isPending && <Attesa testo="Caricamento delle statistiche" righe={8} />}
      {isError && <Errore errore={error} testo="Impossibile caricare le statistiche" />}
      {risposta && (
        <div className={`space-y-14 transition-opacity ${isPlaceholderData ? "opacity-60" : ""}`} aria-busy={isPlaceholderData}>
          <Visite dati={risposta.data} />
          <Redazione dati={risposta.data} />
        </div>
      )}
      <Qualita />
    </Pagina>
  );
}

function Visite({ dati }: { dati: Dati }) {
  const { sito, dal, al } = dati;
  if (!sito.raccolta_dal) {
    return (
      <Sezione titolo="Visite e utilizzo">
        <p className="max-w-[70ch] text-text-main">
          Nessuna visita ancora raccolta. I conteggi partono dalla prima persona che apre il sito dopo la pubblicazione; le visite dei redattori collegati
          non contano.
        </p>
      </Sezione>
    );
  }
  const paragone = confrontabile(dati);
  const somma = (evento: string): Confronto =>
    sito.totali
      .filter((t) => t.evento === evento)
      .reduce((s, t) => ({ attuale: s.attuale + t.attuale, precedente: s.precedente + t.precedente }), { attuale: 0, precedente: 0 });
  const voci = (evento: EventoSito): VoceBarra[] =>
    sito.totali
      .filter((t) => t.evento === evento && t.attuale > 0)
      .slice(0, VOCI_MAX)
      .map((t) => ({ nome: etichettaValore(evento, t.valore), n: t.attuale }));
  const cifra = (nome: string, evento: EventoSito, nota?: string) => {
    const c = somma(evento);
    return { nome, valore: numero(c.attuale), confronto: paragone ? c : undefined, nota };
  };
  const conVisitatori = sito.serie.filter((s) => s.visitatori > 0);
  const media = Math.round(conVisitatori.reduce((s, g) => s + g.visitatori, 0) / conVisitatori.length);
  const ricerche = somma("ricerca").attuale;
  const senzaRisultati = somma("ricerca_vuota").attuale;

  return (
    <Sezione
      titolo="Visite e utilizzo"
      nota={`Raccolte dal ${giorno(sito.raccolta_dal)} su entrambi i siti. Sono indicative: chi blocca i contatori non si vede, i redattori collegati non contano.`}
    >
      <div className="grid gap-x-12 gap-y-8 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Colonne
          unita="visite"
          dati={raggruppa(sito.serie.map((s) => ({ giorno: s.giorno, n: s.visite })), dal, al)}
          confronto={paragone ? somma("visita") : undefined}
        />
        <div>
          <Registro
            voci={[
              {
                nome: "Visitatori al giorno",
                valore: conVisitatori.length ? numero(media) : "—",
                nota: sito.visitatori_attivi || conVisitatori.length ? "Stima, media dei giorni raccolti" : "Stima spenta",
              },
              cifra("Pagine aperte", "pagina"),
              cifra("Ricerche", "ricerca", ricerche ? `${quota(senzaRisultati, ricerche)} senza risultati` : undefined),
              cifra("Schede aperte", "scheda"),
              cifra("Carte d'archivio aperte", "carta"),
              cifra("Esportazioni", "esportazione"),
            ]}
          />
          <button type="button" onClick={() => esportaCsv(dati)} className={`${pulsanteVuoto} mt-4 inline-flex items-center gap-2`}>
            <Download className="size-4" aria-hidden="true" />
            Scarica in CSV
          </button>
        </div>
      </div>
      <div className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
        <Riquadro titolo="Pagine più aperte">
          <Barre voci={voci("pagina")} />
        </Riquadro>
        <Riquadro titolo="Campi più cercati">
          <Barre voci={voci("filtro")} />
        </Riquadro>
        <Riquadro titolo="Da dove arrivano">
          <Barre voci={voci("provenienza")} />
        </Riquadro>
        <Riquadro titolo="Con quale dispositivo e in che lingua">
          <div className="space-y-6">
            <Barre voci={voci("dispositivo")} max={somma("dispositivo").attuale} />
            <Barre voci={voci("lingua")} max={somma("lingua").attuale} />
          </div>
        </Riquadro>
      </div>
    </Sezione>
  );
}

function Redazione({ dati: { redazione: r } }: { dati: Dati }) {
  return (
    <Sezione titolo="Lavoro della redazione">
      {r.in_attesa > 0 && (
        <Link
          to="/admin"
          className="mb-6 flex items-center justify-between gap-4 rounded-ui border border-border-strong bg-bg-card px-4 py-3 hover:bg-item-hover transition-colors"
        >
          <span className="text-text-main">
            <span className="font-semibold">
              {numero(r.in_attesa)} {r.in_attesa === 1 ? "segnalazione aspetta" : "segnalazioni aspettano"} una decisione
            </span>
            {r.piu_vecchia && <span className="block text-sm text-text-accent">La più vecchia è del {giorno(r.piu_vecchia)}</span>}
          </span>
          <ArrowRight className="size-5 shrink-0 text-primary" aria-hidden="true" />
        </Link>
      )}
      <div className="grid gap-x-12 gap-y-8 md:grid-cols-2">
        <Registro
          voci={[
            { nome: "Segnalazioni ricevute", valore: numero(r.ricevute.attuale), confronto: r.ricevute },
            { nome: "Accettate", valore: numero(r.accettate.attuale), confronto: r.accettate },
            { nome: "Respinte", valore: numero(r.respinte.attuale), confronto: r.respinte },
            { nome: "Dati corretti", valore: numero(r.correzioni.attuale), confronto: r.correzioni },
            {
              nome: "Tempo per decidere",
              valore: r.ore_mediane === null ? "—" : durata(r.ore_mediane),
              nota: "Metà delle segnalazioni in meno di così",
            },
          ]}
        />
        {r.per_redattore && (
          <table className="w-full self-start text-left border-t border-border-strong">
            <caption className="sr-only">Attività nel periodo, per redattore</caption>
            <thead>
              <tr className="border-b border-border-base text-sm text-text-accent">
                <th scope="col" className="py-2.5 font-semibold">Redattore</th>
                <th scope="col" className="py-2.5 pl-4 font-semibold text-right">Decisioni</th>
                <th scope="col" className="py-2.5 pl-4 font-semibold text-right">Dati corretti</th>
              </tr>
            </thead>
            <tbody>
              {r.per_redattore.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-2.5 text-text-accent">Nessuna attività nel periodo.</td>
                </tr>
              )}
              {r.per_redattore.map((x, i) => (
                <tr key={`${x.nome}-${i}`} className="border-b border-border-base">
                  <th scope="row" className="py-2.5 font-medium break-words">{x.nome}</th>
                  <td className="py-2.5 pl-4 text-right">{numero(x.decisioni)}</td>
                  <td className="py-2.5 pl-4 text-right">{numero(x.correzioni)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Sezione>
  );
}

function Qualita() {
  const { data, isPending, isError, error } = useQualita();
  return (
    <Sezione titolo="Dati da completare" nota="Che cosa manca oggi in tutto il catasto: non dipende dal periodo scelto.">
      {isPending && <Attesa testo="Caricamento degli indicatori" />}
      {isError && <Errore errore={error} testo="Impossibile caricare gli indicatori" />}
      {data && (
        <ul className="border-t border-border-strong">
          {data.data.map((d) => (
            <li
              key={d.chiave}
              className="grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)_14rem] items-center gap-x-6 gap-y-1.5 py-3 border-b border-border-base"
            >
              <span className="text-text-main">{d.nome}</span>
              <span className="order-last md:order-none col-span-2 md:col-span-1">
                <Misura n={d.n} max={d.totale} />
              </span>
              <span className="text-right tabular-nums">
                <span className="font-semibold text-text-main">{quota(d.n, d.totale)}</span>
                <span className="block md:inline md:ml-2 text-sm text-text-accent">
                  {numero(d.n)} su {numero(d.totale)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Sezione>
  );
}
