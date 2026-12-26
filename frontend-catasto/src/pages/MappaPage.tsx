import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { MISURE_MAPPA, type FiltroLuogo, type LuogoMappa, type MisuraMappa } from "@catasto/shared";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { useLanguage, useT } from "../i18n";
import { useMappaLuoghi } from "../hooks/useMappaLuoghi";
import { useFilters } from "../context/FilterContext";
import MappaLeaflet, { type CittaSullaMappa, type Inquadra, type PuntoMappa, type Sfondo, type StatoSfondo } from "../features/mappa/MappaLeaflet";
import ElencoFuochi from "../features/mappa/ElencoFuochi";
import LegendaConfini from "../features/mappa/LegendaConfini";
import MenuMappa from "../features/mappa/MenuMappa";
import type { Soggetto } from "../features/mappa/lib/soggetto";
import { DESKTOP_QUERY } from "../hooks/useMediaQuery";
import PannelloFirenze from "../features/mappa/PannelloFirenze";
import PannelloCappelle from "../features/mappa/PannelloCappelle";
import PannelloZone from "../features/mappa/PannelloZone";
import SegnalazioneLuogoModal from "../features/segnalazioni/components/SegnalazioneLuogoModal";
import {
  CERTEZZE_MAPPA,
  COLORE_CERTEZZA,
  INDICATORI,
  classe,
  mescola,
  pesoClasse,
  raggio,
  soglieQuantili,
  type CertezzaMappa,
  type Indicatore,
  type Misura,
} from "../features/mappa/lib/mappa";
import type { Citta } from "../features/mappa/lib/citta";
import {
  COLORE_QUARTIERE,
  CONFINI,
  ETICHETTA_QUARTIERE,
  NOME_QUARTIERE,
  QUARTIERI,
  confiniQuartieri,
  dentroFirenze,
  gonfaloniConDati,
  type GonfaloneConDati,
  type Quartiere,
} from "../features/mappa/lib/gonfaloni";
import {
  CITTA_A_CAPPELLE,
  NOMI_CITTA_A_CAPPELLE,
  cittaDelQuartiere,
  cittaDellaCappella,
  conPosizionePropria,
  quartieriConDati,
  type CittaACappelle,
  type QuartiereConDati,
} from "../features/mappa/lib/cappelle";
import {
  CITTA_A_LUOGHI,
  NOMI_CITTA_A_LUOGHI,
  cittaDelLuogo,
  contadoSullaCitta,
  nonRegistrata,
  zoneConDati,
  type CittaALuoghi,
  type ZonaConDati,
} from "../features/mappa/lib/zone";
import { astDelLuogo, conGonfalone, conLuogo, conQuartiere, filtriDelLuogo, ricercaDaUrl } from "../features/mappa/lib/ricerca";
import { mappaPageMessages } from "./MappaPage.messages";

/** Colori del tema letti dalle variabili CSS; si rileggono quando cambia il tema (classe `dark`). */
function useColoriTema() {
  const leggi = () => {
    const css = getComputedStyle(document.documentElement);
    const v = (nome: string) => css.getPropertyValue(nome).trim() || "#888888";
    return {
      sicura: v(COLORE_CERTEZZA.sicura),
      localita: v(COLORE_CERTEZZA.localita),
      approssimata: v(COLORE_CERTEZZA.approssimata),
      solo_piviere: v(COLORE_CERTEZZA.solo_piviere),
      scala: v("--chart-1"),
      fondo: v("--color-bg-main"),
      testo: v("--color-text-main"),
      sfumato: v("--chart-8"),
      quartieri: Object.fromEntries(QUARTIERI.map((q) => [q, v(COLORE_QUARTIERE[q])])) as Record<Quartiere, string>,
      quartieriCitta: Object.fromEntries(NOMI_CITTA_A_CAPPELLE.flatMap((c) => CITTA_A_CAPPELLE[c].quartieri.map((q) => [q.id, v(q.colore)]))) as Record<number, string>,
      zone: Object.fromEntries(NOMI_CITTA_A_LUOGHI.flatMap((c) => CITTA_A_LUOGHI[c].zone.map((z) => [z.id, v(z.colore)]))) as Record<number, string>,
    };
  };
  const [colori, setColori] = useState(leggi);
  useEffect(() => {
    const osservatore = new MutationObserver(() => setColori(leggi()));
    osservatore.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => osservatore.disconnect();
  }, []);
  return colori;
}

const soggettoLuogo = (l: LuogoMappa): Soggetto => ({ tipo: "luogo", id: l.id, nome: l.nome, fuochi: l.fuochi, livelli: l.filtro });
const soggettoGonfalone = (g: GonfaloneConDati): Soggetto => ({
  tipo: "gonfalone",
  id: g.id,
  nome: g.nome,
  fuochi: g.fuochi,
  livelli: { piviere: g.id },
});

/** I filtri del quartiere prendono anche le sue cappelle fuori dalle mura: il numero le comprende. */
const soggettoQuartiere = (citta: CittaACappelle, q: QuartiereConDati): Soggetto => ({
  tipo: "quartiere",
  id: q.id,
  nome: q.nome,
  fuochi: q.fuochi + q.fuochi_fuori,
  livelli: { serie: CITTA_A_CAPPELLE[citta].serie, quartiere: q.id },
});

const soggettoZona = (citta: CittaALuoghi, z: ZonaConDati): Soggetto => ({
  tipo: CITTA_A_LUOGHI[citta].tipo,
  id: z.id,
  nome: z.nome,
  fuochi: z.fuochi,
  livelli: z.filtro,
});

const NOME_CITTA = { firenze: "cityOfFlorence", pisa: "cityOfPisa", volterra: "cityOfVolterra", sanMiniato: "cityOfSanMiniato", prato: "cityOfPrato", pistoia: "cityOfPistoia" } as const;

const BORDI_FIRENZE = confiniQuartieri();
const QUARTIERI_FIRENZE = QUARTIERI.map((q) => ({ nome: NOME_QUARTIERE[q], dove: ETICHETTA_QUARTIERE[q] }));

export default function MappaPage() {
  const t = useT(mappaPageMessages);
  const { lang } = useLanguage();
  const location = useLocation();
  const ricerca = useMemo(() => ricercaDaUrl(location.search, location.hash), [location.search, location.hash]);
  const { filtri } = ricerca;
  const { dati, loading, error, unavailable, retry } = useMappaLuoghi(ricerca, t("loading"));
  const colori = useColoriTema();

  const [misuraScelta, setMisuraScelta] = useState<MisuraMappa>("fuochi");
  const [indicatore, setIndicatore] = useState<Indicatore>("certezza");
  const [certezze, setCertezze] = useState<Set<CertezzaMappa>>(() => new Set(CERTEZZE_MAPPA));
  const [sfondo, setSfondo] = useState<Sfondo>("osm");
  const [statoSfondo, setStatoSfondo] = useState<StatoSfondo | null>(null);
  const [soglia, setSoglia] = useState(1);
  const [selezionato, setSelezionato] = useState<number | null>(null);
  const selezionatoRef = useRef(selezionato);
  selezionatoRef.current = selezionato;
  const [centra, setCentra] = useState<{ lat: number; lng: number } | null>(null);
  const [dentro, setDentro] = useState<Citta | null>(null);
  /** Cappella di Pisa o di Pistoia aperta per ultima: resta segnata nel pannello. */
  const [cappella, setCappella] = useState<number | null>(() => (cittaDellaCappella(ricerca.luogo) ? ricerca.luogo : null));
  /** Il pannello mostra le famiglie del luogo scelto; scegliendone un altro l'elenco lo segue. */
  const [elenco, setElenco] = useState(false);
  const [menu, setMenu] = useState<{ soggetto: Soggetto; punto: PuntoMappa } | null>(null);
  const [inquadra, setInquadra] = useState<Inquadra | null>(null);
  const navigate = useNavigate();
  const { applyFilters, applyQuery } = useFilters();
  const [segnalaAperta, setSegnalaAperta] = useState(false);

  const fmt = useCallback(
    (n: number, cifre = 0) => n.toLocaleString(lang === "en" ? "en-GB" : "it-IT", { maximumFractionDigits: cifre }),
    [lang],
  );
  const fmtIndicatore = useCallback(
    (ind: Exclude<Indicatore, "certezza">, v: number | null) => {
      if (v === null) return t("none");
      if (ind === "quota_mestiere" || ind === "quota_migrazione") return `${fmt(v * 100)}%`;
      return fmt(v, ind === "ampiezza_media" ? 1 : 0);
    },
    [fmt, t],
  );

  // Un backend che non dà ancora le bocche lascia solo i fuochi.
  const conBocche = dati?.bocche !== undefined;
  const chiave: MisuraMappa = conBocche ? misuraScelta : "fuochi";
  const misura = useMemo<Misura>(() => {
    const unita = t(`unit_${chiave}`);
    return { chiave, unita, conta: (n) => (n === 1 ? t(`one_${chiave}`) : `${fmt(n)} ${unita}`) };
  }, [chiave, fmt, t]);
  const { conta } = misura;
  /** I luoghi, dal più grande nella misura scelta: gli elenchi seguono quest'ordine. */
  const luoghi = useMemo(() => [...(dati?.luoghi ?? [])].sort((a, b) => b[chiave] - a[chiave]), [dati, chiave]);

  const firenze = dati?.firenze ?? null;
  /** Città con le cappelle sotto i quartieri, se il server ne dà le somme. */
  const cittaACappelle = useMemo(
    () =>
      NOMI_CITTA_A_CAPPELLE.flatMap((citta) => {
        const mappa = dati?.[citta];
        if (!mappa) return [];
        const suoi = luoghi.filter((l) => cittaDellaCappella(l.id) === citta);
        return [{ citta, mappa, luoghi: suoi, quartieri: quartieriConDati(citta, mappa, suoi) }];
      }),
    [dati, luoghi],
  );
  /** Città le cui zone sono luoghi, se la ricerca vi trova fuochi. */
  const cittaALuoghi = useMemo(
    () =>
      NOMI_CITTA_A_LUOGHI.map((citta) => {
        const suoi = luoghi.filter((l) => cittaDelLuogo(l.id) === citta);
        return {
          citta,
          zone: zoneConDati(citta, suoi),
          totale: suoi.reduce((s, l) => s + l[chiave], 0),
          senzaZona: suoi.find((l) => l.id === CITTA_A_LUOGHI[citta].senzaZona)?.[chiave] ?? 0,
          vuota: suoi.length === 0,
        };
      }).filter((c) => !c.vuota),
    [luoghi, chiave],
  );
  // I luoghi di tutte queste città stanno quasi tutti sullo stesso punto, il centro: al loro posto c'è la città.
  const tutti = useMemo(
    () => luoghi.filter((l) => !cittaDelLuogo(l.id) && (conPosizionePropria(l) || !cittaACappelle.some((c) => c.citta === cittaDellaCappella(l.id)))),
    [luoghi, cittaACappelle],
  );
  const gonfaloni = useMemo(() => (firenze ? gonfaloniConDati(firenze) : []), [firenze]);
  // In città il pannello è quello dei gonfaloni, finché non si sceglie un luogo del contado.
  const inCitta = dentro === "firenze" && !!firenze && selezionato === null;
  const vistaCappelle = cittaACappelle.find((c) => c.citta === dentro) ?? null;
  const inCappelle = selezionato === null ? vistaCappelle : null;
  const vistaZone = cittaALuoghi.find((c) => c.citta === dentro) ?? null;
  const inZone = selezionato === null ? vistaZone : null;
  const popoliDentro = useMemo(() => (firenze ? tutti.filter((l) => dentroFirenze([l.lat, l.lng])) : []), [firenze, tutti]);
  const contadoDentro = useMemo(() => (vistaZone ? contadoSullaCitta(vistaZone.citta, tutti) : []), [vistaZone, tutti]);
  const visibili = useMemo(() => {
    // Il luogo selezionato resta: arrivandoci da un fuoco la mappa è già abbastanza vicina da aprire la città.
    const nascosti = new Set((dentro === "firenze" ? popoliDentro : contadoDentro).map((l) => l.id).filter((id) => id !== selezionato));
    return tutti.filter((l) => certezze.has(l.certezza) && l.fuochi >= soglia && !nascosti.has(l.id));
  }, [tutti, certezze, soglia, dentro, popoliDentro, contadoDentro, selezionato]);

  // In città le classi si calcolano sulle sue zone: con quelle del contado finirebbero quasi tutti nella più alta.
  const soglie = useMemo(
    () =>
      indicatore === "certezza"
        ? []
        : soglieQuantili((inCitta ? gonfaloni : (inCappelle?.quartieri ?? inZone?.zone ?? visibili)).map((l) => l[indicatore]).filter((v): v is number => v !== null)),
    [visibili, gonfaloni, inCitta, inCappelle, inZone, indicatore],
  );

  const coloreValore = useCallback(
    (v: number | null) =>
      v === null
        ? mescola(colori.testo, colori.fondo, 30)
        : mescola(colori.scala, colori.fondo, pesoClasse(classe(v, soglie), soglie.length + 1)),
    [colori, soglie],
  );
  const colore = useCallback(
    (l: LuogoMappa) => {
      // Intorno alla città i cerchi del contado si smorzano: i loro colori vorrebbero dire altro da quelli delle zone.
      if (inCitta || inCappelle || inZone) return colori.sfumato;
      return indicatore === "certezza" ? colori[l.certezza] : coloreValore(l[indicatore]);
    },
    [inCitta, inCappelle, inZone, indicatore, colori, coloreValore],
  );
  const coloreGonfalone = useCallback(
    (g: GonfaloneConDati) => (indicatore === "certezza" ? colori.quartieri[g.quartiere] : coloreValore(g[indicatore])),
    [indicatore, colori, coloreValore],
  );

  const coloreQuartiere = useCallback(
    (q: QuartiereConDati) => (indicatore === "certezza" ? colori.quartieriCitta[q.id] : coloreValore(q[indicatore])),
    [indicatore, colori, coloreValore],
  );

  const coloreZona = useCallback(
    (z: ZonaConDati) => (indicatore === "certezza" ? colori.zone[z.id] : coloreValore(z[indicatore])),
    [indicatore, colori, coloreValore],
  );

  const raggioLuogo = useCallback((l: LuogoMappa) => raggio(l[chiave], chiave), [chiave]);
  const conteggioLuogo = useCallback((l: LuogoMappa) => conta(l[chiave]), [conta, chiave]);

  const perCertezza = useMemo(() => {
    const conti = Object.fromEntries(CERTEZZE_MAPPA.map((c) => [c, { luoghi: 0, totale: 0 }])) as Record<
      CertezzaMappa,
      { luoghi: number; totale: number }
    >;
    for (const l of tutti) {
      conti[l.certezza].luoghi++;
      conti[l.certezza].totale += l[chiave];
    }
    return conti;
  }, [tutti, chiave]);

  // `?luogo=`: una volta per URL si apre la scheda e si centra la mappa, poi l'utente è libero.
  const luogoFatto = useRef<string | null>(null);
  const chiaveUrl = location.search + location.hash;
  const luogoRichiesto = ricerca.luogo;
  useEffect(() => {
    if (!dati || luogoRichiesto === null || luogoFatto.current === chiaveUrl) return;
    luogoFatto.current = chiaveUrl;
    const l = tutti.find((x) => x.id === luogoRichiesto);
    if (!l) return;
    setSelezionato(l.id);
    setCentra({ lat: l.lat, lng: l.lng });
  }, [dati, tutti, luogoRichiesto, chiaveUrl]);
  // `?gonfalone=`: all'arrivo si inquadra la città; poi l'URL segue la scelta, così «indietro» la ritrova.
  const gonfaloneScelto = ricerca.gonfalone;
  const quartiereScelto = ricerca.quartiere;
  /** Zona che il catasto non registra: non è un luogo, e nell'URL non c'è. */
  const [zonaVuota, setZonaVuota] = useState<number | null>(null);
  const zonaScelta = zonaVuota ?? luogoRichiesto;
  const arrivo = useRef<Citta | null>(
    gonfaloneScelto !== null ? "firenze" : (cittaDelQuartiere(quartiereScelto) ?? cittaDellaCappella(luogoRichiesto) ?? cittaDelLuogo(luogoRichiesto)),
  );
  useEffect(() => {
    const citta = arrivo.current;
    if (!citta || !(citta === "firenze" ? firenze : [...cittaACappelle, ...cittaALuoghi].some((c) => c.citta === citta))) return;
    arrivo.current = null;
    // Una cappella con una posizione sua si apre come gli altri luoghi, senza inquadrare la città.
    if (tutti.some((l) => l.id === luogoRichiesto)) return;
    setInquadra({ cosa: citta });
  }, [firenze, cittaACappelle, cittaALuoghi, tutti, luogoRichiesto]);
  const scegliGonfalone = useCallback(
    (id: number | null) => {
      setSelezionato(null);
      navigate({ search: conGonfalone(location.search, id), hash: location.hash }, { replace: true });
    },
    [navigate, location.search, location.hash],
  );
  const scegliQuartiere = useCallback(
    (id: number | null) => {
      setSelezionato(null);
      setCappella(null);
      navigate({ search: conQuartiere(location.search, id), hash: location.hash }, { replace: true });
    },
    [navigate, location.search, location.hash],
  );
  const scegliZona = useCallback(
    (id: number | null) => {
      const vuota = id !== null && nonRegistrata({ id });
      setSelezionato(null);
      setZonaVuota(vuota ? id : null);
      if (vuota) setElenco(false);
      navigate({ search: conLuogo(location.search, vuota ? null : id), hash: location.hash }, { replace: true });
    },
    [navigate, location.search, location.hash],
  );
  const cambiaDentro = useCallback((ora: Citta | null) => {
    setDentro(ora);
    // Uscendo dalla città la sua zona lascia il pannello, e con lui il suo elenco.
    if (!ora) setElenco((e) => e && selezionatoRef.current !== null);
  }, []);
  const apriCitta = useCallback((citta: Citta) => {
    setElenco(false);
    setSelezionato(null);
    setInquadra({ cosa: citta });
  }, []);
  const tornaToscana = () => {
    setElenco(false);
    setCappella(null);
    setZonaVuota(null);
    // Toglie dall'URL la scheda aperta, di qualunque città sia.
    scegliGonfalone(null);
    setInquadra({ cosa: "toscana" });
  };
  // Prima di uscire l'URL ricorda la scheda: «indietro» la riapre.
  const apriFuochi = useCallback(
    (livelli: FiltroLuogo, ritorno: string) => {
      navigate({ search: ritorno, hash: location.hash }, { replace: true });
      if (ricerca.ast) applyQuery(astDelLuogo(ricerca.ast, livelli));
      else applyFilters(filtriDelLuogo(filtri, livelli));
      navigate("/");
    },
    [navigate, location.hash, ricerca.ast, filtri, applyQuery, applyFilters],
  );
  const consultazione = (x: Soggetto) => {
    if (!x.livelli) return;
    const conScheda = { luogo: conLuogo, gonfalone: conGonfalone, quartiere: conQuartiere, contrada: conLuogo, terziere: conLuogo, porta: conLuogo }[x.tipo];
    apriFuochi(x.livelli, conScheda(location.search, x.id));
  };
  const scegliSoggetto = (x: Soggetto) => {
    if (x.tipo === "luogo") setSelezionato(x.id);
    else if (x.tipo === "gonfalone") scegliGonfalone(x.id);
    else if (x.tipo === "quartiere") scegliQuartiere(x.id);
    else scegliZona(x.id);
  };
  const apriMenu = useCallback((soggetto: Soggetto, { x, y }: PuntoMappa) => setMenu({ soggetto, punto: { x, y } }), []);
  const chiudiMenu = useCallback(() => setMenu(null), []);
  const apriMenuLuogo = useCallback((l: LuogoMappa, punto: PuntoMappa) => apriMenu(soggettoLuogo(l), punto), [apriMenu]);
  const cittaSullaMappa = useMemo(() => {
    const citta: CittaSullaMappa[] = [];
    if (firenze && firenze.fuochi > 0) {
      citta.push({
        citta: "firenze",
        zone: gonfaloni.flatMap((g) => {
          const confine = CONFINI.get(g.id);
          return confine ? [{ id: g.id, nome: g.nome, fuochi: g.fuochi, conteggio: conta(g[chiave]), colore: coloreGonfalone(g), confine, etichetta: g.etichetta }] : [];
        }),
        bordi: BORDI_FIRENZE,
        nomiLontani: QUARTIERI_FIRENZE,
        scelto: gonfaloneScelto,
        onScegli: scegliGonfalone,
        onMenu: (id, punto) => {
          const g = gonfaloni.find((x) => x.id === id);
          if (g) apriMenu(soggettoGonfalone(g), punto);
        },
        numero: fmt(firenze[chiave]),
        etichettaSimbolo: t("openFlorence", { quanti: conta(firenze[chiave]) }),
      });
    }
    for (const { citta: nome, mappa, quartieri } of cittaACappelle) {
      if (mappa.fuochi === 0) continue;
      const { confini, approssimati, nomiLontani } = CITTA_A_CAPPELLE[nome];
      citta.push({
        citta: nome,
        zone: quartieri.map((q) => ({
          id: q.id,
          nome: q.nome,
          fuochi: q.fuochi,
          conteggio: conta(q[chiave]),
          colore: coloreQuartiere(q),
          confine: confini.get(q.id) ?? [],
          etichetta: q.etichetta,
        })),
        approssimati,
        nomiLontani,
        scelto: quartieri.some((q) => q.id === quartiereScelto) ? quartiereScelto : null,
        onScegli: scegliQuartiere,
        onMenu: (id, punto) => {
          const q = quartieri.find((x) => x.id === id);
          if (q) apriMenu(soggettoQuartiere(nome, q), punto);
        },
        numero: fmt(mappa[chiave]),
        etichettaSimbolo: t(`open_${nome}`, { quanti: conta(mappa[chiave]) }),
      });
    }
    for (const { citta: nome, zone, totale } of cittaALuoghi) {
      const { confini, approssimati, nomiLontani } = CITTA_A_LUOGHI[nome];
      citta.push({
        citta: nome,
        zone: zone.map((z) => ({
          id: z.id,
          nome: z.nome,
          fuochi: z.fuochi,
          conteggio: conta(z[chiave]),
          colore: coloreZona(z),
          confine: confini.get(z.id) ?? [],
          etichetta: z.etichetta,
          senzaDati: nonRegistrata(z) ? t("notRecorded") : undefined,
        })),
        approssimati,
        nomiLontani,
        scelto: zone.some((z) => z.id === zonaScelta) ? zonaScelta : null,
        onScegli: scegliZona,
        onMenu: (id, punto) => {
          const z = zone.find((x) => x.id === id);
          if (z) apriMenu(soggettoZona(nome, z), punto);
        },
        numero: fmt(totale),
        etichettaSimbolo: t(`open_${nome}`, { quanti: conta(totale) }),
      });
    }
    return citta;
  }, [firenze, gonfaloni, coloreGonfalone, gonfaloneScelto, scegliGonfalone, cittaACappelle, coloreQuartiere, quartiereScelto, scegliQuartiere, cittaALuoghi, coloreZona, zonaScelta, scegliZona, apriMenu, chiave, conta, fmt, t]);
  const inUnaCitta =
    (gonfaloneScelto !== null && !!firenze) ||
    cittaACappelle.some((c) => c.luoghi.some((l) => l.id === luogoRichiesto)) ||
    cittaALuoghi.some((c) => c.citta === cittaDelLuogo(luogoRichiesto));
  const luogoMancante = !!dati && luogoRichiesto !== null && !inUnaCitta && !tutti.some((l) => l.id === luogoRichiesto);

  const scelto = tutti.find((l) => l.id === selezionato) ?? null;
  // La scheda sta sotto i controlli: scelto un cerchio, va portata in vista.
  const scheda = useRef<HTMLElement>(null);
  useEffect(() => {
    if (selezionato !== null && !elenco) scheda.current?.scrollIntoView?.({ block: "nearest" });
  }, [selezionato, elenco]);
  const gonfaloneMostrato = inCitta ? (gonfaloni.find((g) => g.id === gonfaloneScelto) ?? null) : null;
  const cappellaMostrata = inCappelle?.luoghi.find((l) => l.id === cappella) ?? null;
  const quartiereMostrato = inCappelle?.quartieri.find((q) => q.id === quartiereScelto) ?? null;
  const zonaMostrata = inZone?.zone.find((z) => z.id === zonaScelta) ?? null;
  const luogoMostrato = scelto ?? cappellaMostrata;
  const soggetto = luogoMostrato
    ? soggettoLuogo(luogoMostrato)
    : gonfaloneMostrato
      ? soggettoGonfalone(gonfaloneMostrato)
      : inCappelle && quartiereMostrato
        ? soggettoQuartiere(inCappelle.citta, quartiereMostrato)
        : inZone && zonaMostrata
          ? soggettoZona(inZone.citta, zonaMostrata)
          : null;
  const conElenco = elenco && soggetto?.livelli ? soggetto : null;
  // L'elenco si legge dall'inizio: il pannello torna su, e sul telefono, dove sta sotto la mappa, viene in vista.
  const pannello = useRef<HTMLElement>(null);
  const chiaveElenco = conElenco && `${conElenco.tipo}-${conElenco.id}`;
  useEffect(() => {
    if (!chiaveElenco || !pannello.current) return;
    pannello.current.scrollTop = 0;
    if (!window.matchMedia?.(DESKTOP_QUERY).matches) pannello.current.scrollIntoView?.({ block: "start" });
  }, [chiaveElenco]);
  // «Torna alla scheda» rimette la tastiera sul pulsante che aveva aperto l'elenco.
  const tornato = useRef(false);
  useEffect(() => {
    if (elenco || !tornato.current) return;
    tornato.current = false;
    pannello.current?.querySelector<HTMLElement>("[data-mostra-fuochi]")?.focus();
  }, [elenco]);
  const nFiltri = Object.keys(filtri).length;
  const nonInMappa = {
    totale: (dati?.non_localizzati[chiave] ?? 0) - (firenze?.[chiave] ?? 0),
    luoghi: (dati?.non_localizzati.luoghi ?? 0) - (firenze?.luoghi ?? 0),
  };
  const totale = dati?.[chiave] ?? 0;
  const maxFuochi = Math.max(1, ...tutti.map((l) => l.fuochi));

  const toggleCertezza = (c: CertezzaMappa) =>
    setCertezze((prev) => {
      const next = new Set(prev);
      if (next.has(c)) next.delete(c);
      else next.add(c);
      return next;
    });

  // Comuni al pannello della Toscana e a quello della città.
  const avvisoFiltri = (nFiltri > 0 || ricerca.ast) && (
      <div className="text-sm flex flex-col gap-1">
        <p>{ricerca.ast ? t("advancedActive") : t("filtersActive", { n: nFiltri })}</p>
        <Link to="/mappa" className="text-primary underline self-start">
          {t("filtersClear")}
        </Link>
      </div>
    );
  // La parola attiva è in grassetto; la copia nascosta ne tiene il posto, così la levetta non si sposta.
  const parolaMisura = (m: MisuraMappa) => (
    <span className={`grid ${chiave === m ? "font-semibold" : "text-text-accent"}`}>
      {t(`measure_${m}`)}
      <span aria-hidden="true" className="invisible h-0 font-semibold">
        {t(`measure_${m}`)}
      </span>
    </span>
  );
  const scegliMisura = conBocche && (
    <div>
      <label className="-my-2 min-h-11 inline-flex items-center gap-2.5 cursor-pointer">
        {parolaMisura("fuochi")}
        <input
          type="checkbox"
          role="switch"
          aria-label={t("measureSwitch")}
          checked={chiave === "bocche"}
          onChange={(e) => setMisuraScelta(e.target.checked ? "bocche" : "fuochi")}
          className="appearance-none relative w-9.5 h-5 flex-shrink-0 rounded-full bg-item-selected cursor-pointer after:absolute after:top-[3px] after:left-[3px] after:size-3.5 after:rounded-full after:bg-text-inverted after:transition-transform motion-reduce:after:transition-none checked:after:translate-x-[18px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
        {parolaMisura("bocche")}
      </label>
      {chiave === "bocche" && <p className="mt-2 text-xs text-text-accent">{t("measureNote")}</p>}
    </div>
  );
  const coloraPer = (
    <div className="flex flex-col gap-1">
      <label htmlFor="mappa-indicatore" className="text-sm font-semibold">
        {t("colorBy")}
      </label>
      <select
        id="mappa-indicatore"
        value={indicatore}
        onChange={(e) => setIndicatore(e.target.value as Indicatore)}
        className="min-h-10 bg-bg-card border border-border-strong rounded-ui px-2.5 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/35 focus:border-primary"
      >
        {INDICATORI.map((i) => (
          <option key={i} value={i}>
            {t(i !== "certezza" ? `ind_${i}` : inCitta || inCappelle ? "ind_quartiere" : inZone ? `ind_${CITTA_A_LUOGHI[inZone.citta].tipo}` : "ind_certezza")}
          </option>
        ))}
      </select>
    </div>
  );
  const legenda = indicatore !== "certezza" && soglie.length > 0 && (
      <div className="flex flex-col gap-1" aria-label={t(`ind_${indicatore}`)}>
        <div className="flex h-3">
          {Array.from({ length: soglie.length + 1 }, (_, i) => (
            <span key={i} className="flex-1" style={{ background: mescola(colori.scala, colori.fondo, pesoClasse(i, soglie.length + 1)) }} />
          ))}
        </div>
        <div className="flex justify-between text-xs tabular-nums text-text-accent">
          <span>
            {t("legendLow")} (&lt; {fmtIndicatore(indicatore, soglie[0])})
          </span>
          <span>
            {t("legendHigh")} (≥ {fmtIndicatore(indicatore, soglie[soglie.length - 1])})
          </span>
        </div>
      </div>
    );
  const fondo = (
    <fieldset className="flex flex-col gap-1">
      <legend className="text-sm font-semibold mb-1">{t("background")}</legend>
      {(["osm", "inghirami"] as const).map((s) => (
        <label key={s} htmlFor={`mappa-sfondo-${s}`} className="flex gap-2 items-center cursor-pointer">
          <input id={`mappa-sfondo-${s}`} type="radio" name="mappa-sfondo" checked={sfondo === s} onChange={() => setSfondo(s)} />
          {t(`bg_${s}`)}
        </label>
      ))}
      {sfondo === "inghirami" && (statoSfondo === "caricamento" || statoSfondo === "errore") && (
        <p role="status" className="text-xs opacity-80">
          {t(statoSfondo === "caricamento" ? "bg_loading" : "bg_error")}
        </p>
      )}
    </fieldset>
  );

  return (
    <div className="min-h-screen flex flex-col bg-bg-main text-text-main">
      <Header showHomeLink={true} />

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[22rem_1fr] min-h-0">
        <aside ref={pannello} className="order-2 lg:order-1 bg-bg-sidebar border-t lg:border-t-0 lg:border-r border-border-base p-5 flex flex-col gap-5 lg:overflow-y-auto lg:max-h-[calc(100vh-4.5rem)]">
          {conElenco ? (
            <ElencoFuochi
              key={chiaveElenco}
              soggetto={conElenco}
              ricerca={ricerca}
              onIndietro={() => {
                tornato.current = true;
                setElenco(false);
              }}
              onConsultazione={() => consultazione(conElenco)}
            />
          ) : inCitta && firenze ? (
            <PannelloFirenze
              firenze={firenze}
              gonfaloni={gonfaloni}
              scelto={gonfaloneScelto}
              onScegli={scegliGonfalone}
              onToscana={tornaToscana}
              onMostraFuochi={() => setElenco(true)}
              colore={coloreGonfalone}
              coloreQuartiere={colori.quartieri}
              popoliDentro={popoliDentro}
              misura={misura}
              fmt={fmt}
              fmtIndicatore={fmtIndicatore}
              nomeIndicatore={(ind) => t(`ind_${ind}`)}
            >
              {avvisoFiltri}
              {scegliMisura}
              {coloraPer}
              {legenda}
              {fondo}
            </PannelloFirenze>
          ) : inCappelle ? (
            <PannelloCappelle
              citta={inCappelle.citta}
              mappa={inCappelle.mappa}
              quartieri={inCappelle.quartieri}
              luoghi={inCappelle.luoghi}
              scelto={quartiereScelto}
              onScegli={scegliQuartiere}
              cappella={cappella}
              onToscana={tornaToscana}
              onMostraFuochi={() => {
                setCappella(null);
                setElenco(true);
              }}
              onMostraCappella={(l) => {
                setCappella(l.id);
                setElenco(true);
              }}
              colore={coloreQuartiere}
              coloreQuartiere={colori.quartieriCitta}
              misura={misura}
              fmt={fmt}
              fmtIndicatore={fmtIndicatore}
              nomeIndicatore={(ind) => t(`ind_${ind}`)}
            >
              {avvisoFiltri}
              {scegliMisura}
              {coloraPer}
              {legenda}
              {fondo}
            </PannelloCappelle>
          ) : inZone ? (
            <PannelloZone
              citta={inZone.citta}
              totale={inZone.totale}
              senzaZona={inZone.senzaZona}
              zone={inZone.zone}
              contado={contadoDentro}
              scelta={zonaScelta}
              onScegli={scegliZona}
              onApriLuogo={setSelezionato}
              onToscana={tornaToscana}
              onMostraFuochi={() => setElenco(true)}
              colore={coloreZona}
              coloreZona={colori.zone}
              misura={misura}
              fmt={fmt}
              fmtIndicatore={fmtIndicatore}
              nomeIndicatore={(ind) => t(`ind_${ind}`)}
            >
              {avvisoFiltri}
              {scegliMisura}
              {coloraPer}
              {legenda}
              {fondo}
            </PannelloZone>
          ) : (
            <>
              <div className="flex flex-col gap-2">
                <h2 className="text-2xl font-serif font-semibold text-accent-strong">{t("title")}</h2>
                <p className="text-sm text-text-accent leading-relaxed">{t(`lead_${chiave}`)}</p>
                <p className="text-xs bg-bg-subtle/70 border border-border-base rounded-ui px-3 py-2 text-text-accent">{t("prototype")}</p>
              </div>

              {avvisoFiltri}

              {scegliMisura}

              {coloraPer}

              <fieldset className="flex flex-col gap-2">
                <legend className="text-sm font-semibold mb-1">{t("certainty")}</legend>
                {CERTEZZE_MAPPA.map((c) => (
                  <label key={c} htmlFor={`mappa-cert-${c}`} className="grid grid-cols-[auto_auto_1fr] gap-2 items-start cursor-pointer">
                    <input
                      id={`mappa-cert-${c}`}
                      type="checkbox"
                      checked={certezze.has(c)}
                      onChange={() => toggleCertezza(c)}
                      className="mt-1"
                    />
                    <span
                      aria-hidden="true"
                      className="inline-block w-3 h-3 mt-1.5 border-2"
                      style={{ borderColor: colori[c], background: mescola(colori[c], colori.fondo, 45), borderRadius: "50%" }}
                    />
                    <span className="flex flex-col">
                      <span className="font-semibold">{t(`cert_${c}`)}</span>
                      <span className="text-xs text-text-accent">{t(`cert_${c}_desc`)}</span>
                      <span className="text-xs tabular-nums text-text-accent">
                        {t("countPlaces", { luoghi: fmt(perCertezza[c].luoghi), quanti: conta(perCertezza[c].totale) })}
                      </span>
                    </span>
                  </label>
                ))}
              </fieldset>

              {legenda}

              {fondo}

              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-baseline">
                  <label htmlFor="mappa-soglia" className="text-sm font-semibold">
                    {t("threshold")}
                  </label>
                  <span className="tabular-nums text-sm">{fmt(soglia)}</span>
                </div>
                <input
                  id="mappa-soglia"
                  type="range"
                  min={1}
                  max={Math.min(200, maxFuochi)}
                  value={soglia}
                  onChange={(e) => setSoglia(Number(e.target.value))}
                />
              </div>

              {dati && (
                <div className="text-sm flex flex-col gap-1 border-t border-border-base pt-3">
                  <p className="font-semibold">{t(`inMap_${chiave}`, { pct: fmt(totale ? ((totale - nonInMappa.totale) / totale) * 100 : 0) })}</p>
                  <p className="text-text-accent">
                    {t(firenze ? "notLocated" : "notLocatedFlorence", { quanti: conta(nonInMappa.totale), luoghi: fmt(nonInMappa.luoghi) })}
                  </p>
                </div>
              )}

              {luogoMancante && (
                <p role="status" className="text-sm border border-border-base rounded-ui px-3 py-2">
                  {t("placeMissing")}
                </p>
              )}

              <section ref={scheda} className="scroll-m-5 flex flex-col gap-2.5 bg-bg-card border border-border-base rounded-lg p-3.5 shadow-xs" aria-live="polite">
                <h3 className="text-xs small-caps font-semibold text-accent-strong">{t("selected")}</h3>
                {scelto ? (
                  <div className="flex flex-col gap-1.5 text-sm">
                    <p className="text-lg font-serif font-semibold leading-tight text-text-main">{scelto.nome}</p>
                    <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
                      {scelto.nome_moderno && (
                        <>
                          <dt className="text-text-accent">{t("modern")}</dt>
                          <dd>{scelto.nome_moderno}</dd>
                        </>
                      )}
                      {scelto.piviere && (
                        <>
                          <dt className="text-text-accent">{t("piviere")}</dt>
                          <dd>{scelto.piviere}</dd>
                        </>
                      )}
                      {scelto.serie && (
                        <>
                          <dt className="text-text-accent">{t("serie")}</dt>
                          <dd>{scelto.serie}</dd>
                        </>
                      )}
                      <dt className="text-text-accent">{t("certainty")}</dt>
                      <dd>{t(`cert_${scelto.certezza}`)}</dd>
                      {MISURE_MAPPA.filter((m) => m === "fuochi" || conBocche).map((m) => (
                        <span key={m} className="contents">
                          <dt className="text-text-accent">{t(`measure_${m}`)}</dt>
                          <dd className="tabular-nums">{fmt(scelto[m])}</dd>
                        </span>
                      ))}
                      {(["imponibile_medio", "quota_mestiere", "quota_migrazione", "ampiezza_media"] as const).map((ind) => (
                        <span key={ind} className="contents">
                          <dt className="text-text-accent">{t(`ind_${ind}`)}</dt>
                          <dd className="tabular-nums">{fmtIndicatore(ind, scelto[ind])}</dd>
                        </span>
                      ))}
                    </dl>
                    {scelto.filtro && (
                      <button
                        type="button"
                        data-mostra-fuochi
                        onClick={() => setElenco(true)}
                        className="mt-2 min-h-11 px-4 inline-flex items-center justify-between gap-2 rounded-ui bg-primary text-on-primary font-semibold hover:bg-primary/90"
                      >
                        {t("seeHouseholds", { n: fmt(scelto.fuochi) })}
                        <ArrowRight size={18} aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setSegnalaAperta(true)}
                      className="mt-1 min-h-11 self-start px-3 border border-border-base rounded-ui text-sm hover:bg-item-hover"
                    >
                      {t("reportLocation")}
                    </button>
                  </div>
                ) : (
                  <p className="text-sm text-text-accent">{t("selectHint")}</p>
                )}
              </section>

              {visibili.length > 0 && (
                <nav className="flex flex-col gap-1 border-t border-border-base pt-3" aria-label={t(`top_${chiave}`)}>
                  <h3 className="font-semibold">{t(`top_${chiave}`)}</h3>
                  <ul className="flex flex-col text-sm">
                    {cittaSullaMappa.map((c) => (
                      <li key={c.citta}>
                        <button
                          type="button"
                          onClick={() => apriCitta(c.citta)}
                          className="w-full flex justify-between gap-2 px-2 py-1 text-left font-semibold hover:bg-item-hover rounded-ui"
                        >
                          <span>{t(NOME_CITTA[c.citta])}</span>
                          <span className="tabular-nums">{c.numero}</span>
                        </button>
                      </li>
                    ))}
                    {visibili.slice(0, 8).map((l) => (
                      <li key={l.id}>
                        <button
                          type="button"
                          onClick={() => setSelezionato(l.id)}
                          aria-pressed={l.id === selezionato}
                          className="w-full flex justify-between gap-2 px-2 py-1 text-left hover:bg-item-hover rounded-ui"
                        >
                          <span className="min-w-0 truncate">{l.nome}</span>
                          <span className="tabular-nums text-text-accent">{fmt(l[chiave])}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}

              <p className="text-xs text-text-accent">{t("method")}</p>
            </>
          )}
        </aside>

        <div className="order-1 lg:order-2 relative h-[60vh] lg:h-auto min-h-[24rem] min-w-0">
          {(loading || error || unavailable || (dati && !dati.disponibile)) && (
            <div className="absolute left-14 right-3 top-3 z-[500] p-3 bg-bg-card/95 backdrop-blur-sm border border-border-base rounded-lg shadow-md text-sm flex gap-3 items-center" role="status">
              <span>{unavailable ? t("unavailable") : error ? error : dati && !dati.disponibile ? t("noTable") : t("loading")}</span>
              {error && !unavailable && (
                <button type="button" onClick={retry} className="text-primary underline">
                  {t("retry")}
                </button>
              )}
            </div>
          )}
          {menu && (
            <MenuMappa
              soggetto={menu.soggetto}
              punto={menu.punto}
              onChiudi={chiudiMenu}
              onMostra={() => {
                chiudiMenu();
                scegliSoggetto(menu.soggetto);
                setElenco(true);
              }}
              onConsultazione={() => consultazione(menu.soggetto)}
              onScheda={() => {
                chiudiMenu();
                setElenco(false);
                scegliSoggetto(menu.soggetto);
              }}
            />
          )}
          {vistaZone && <LegendaConfini tipo={CITTA_A_LUOGHI[vistaZone.citta].tipo} conRigata={vistaZone.zone.some(nonRegistrata)} />}
          {vistaCappelle && CITTA_A_CAPPELLE[vistaCappelle.citta].approssimati && <LegendaConfini tipo="quartiere" />}
          <div className="absolute inset-0">
            <MappaLeaflet
              luoghi={visibili}
              colore={colore}
              raggio={raggioLuogo}
              conteggio={conteggioLuogo}
              sfondo={sfondo}
              selezionato={selezionato}
              onSeleziona={setSelezionato}
              onMenu={apriMenuLuogo}
              onMuovi={chiudiMenu}
              suggerimento={t("rightClick")}
              coloreSelezione={colori.testo}
              etichetta={t("mapLabel")}
              centraSu={centra}
              onStatoSfondo={setStatoSfondo}
              citta={cittaSullaMappa}
              inquadra={inquadra}
              onDentro={cambiaDentro}
              onApriCitta={apriCitta}
            />
          </div>
        </div>
      </main>

      <SegnalazioneLuogoModal
        isOpen={segnalaAperta}
        onClose={() => setSegnalaAperta(false)}
        luogo={scelto}
        certezzaLabel={scelto ? t(`cert_${scelto.certezza}`) : ""}
      />

      <Footer />
    </div>
  );
}
