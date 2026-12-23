import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LuogoMappa } from "@catasto/shared";
import giglio from "../../assets/giglio-fiorentino.svg";
import { raggio } from "./lib/mappa";
import {
  CENTRO_FIRENZE,
  CONFINI,
  ETICHETTA_QUARTIERE,
  NOME_QUARTIERE,
  QUARTIERI,
  RIQUADRO_FIRENZE,
  ZOOM_FIRENZE,
  confiniQuartieri,
  type GonfaloneConDati,
} from "./lib/gonfaloni";

/**
 * Fondo storico: Carta geometrica della Toscana di G. Inghirami (1830), WMS CASTORE
 * della Regione Toscana. Il servizio in cache è quello usato dal visore Geoscopio;
 * il vecchio `wmsraster/…?map=wmscastore` non risponde più.
 */
const WMS_CASTORE = "https://www502.regione.toscana.it/castore_cached/wms?map_mnt=castore";
const STRATO_INGHIRAMI = "r_toscan_cst_inghirami_riempimento_fogli_sviluppi@96dpi";
const TOSCANA: L.LatLngBoundsExpression = [
  [42.9, 10.2],
  [44.25, 12.2],
];

/**
 * Il server della Regione chiude a volte la connessione prima di rispondere e
 * Leaflet non riprova mai una tile fallita: qui la si richiede ancora qualche
 * volta, con un parametro in più perché il browser non riusi l'errore.
 */
const TENTATIVI_TILE = 4;
type TileConErrore = (done: L.DoneCallback, tile: HTMLImageElement, e: Event) => void;
const WmsConRiprova = L.TileLayer.WMS.extend({
  _tileOnError(this: L.TileLayer.WMS, done: L.DoneCallback, tile: HTMLImageElement, e: Event) {
    const n = Number(tile.dataset.tentativi ?? 0) + 1;
    if (n < TENTATIVI_TILE && this._map) {
      tile.dataset.tentativi = String(n);
      const url = tile.src.replace(/&riprova=\d+$/, "");
      setTimeout(() => {
        tile.src = `${url}&riprova=${n}`;
      }, 1500 * n);
      return;
    }
    (L.TileLayer.prototype as unknown as { _tileOnError: TileConErrore })._tileOnError.call(this, done, tile, e);
  },
}) as unknown as new (url: string, opzioni: L.WMSOptions) => L.TileLayer.WMS;

export type Sfondo = "osm" | "inghirami";
/** Stato del fondo storico: il server della Regione è lento e a volte non risponde. */
export type StatoSfondo = "caricamento" | "pronto" | "errore";

/** Pixel dentro il riquadro della mappa. */
export type PuntoMappa = { x: number; y: number };

/** Firenze: simbolo unico da lontano, zone dei gonfaloni da vicino. */
export interface FirenzeSullaMappa {
  gonfaloni: GonfaloneConDati[];
  colore: (g: GonfaloneConDati) => string;
  scelto: number | null;
  onScegli: (id: number) => void;
  /** Clic destro su una zona. */
  onMenu: (g: GonfaloneConDati, punto: PuntoMappa) => void;
  /** Numero già formattato e nome accessibile del simbolo. */
  numero: string;
  etichettaSimbolo: string;
  fmt: (n: number) => string;
}

/** Richiesta di inquadratura: ogni nuovo oggetto è una nuova richiesta. */
export type Inquadra = { cosa: "firenze" | "toscana" };

interface Props {
  luoghi: LuogoMappa[];
  /** Colore concreto (#rrggbb) di ogni luogo. */
  colore: (l: LuogoMappa) => string;
  sfondo: Sfondo;
  selezionato: number | null;
  onSeleziona: (id: number) => void;
  /** Colore del bordo del luogo selezionato. */
  coloreSelezione: string;
  etichetta: string;
  /** Se presente, centra la mappa su questo punto (ogni nuovo oggetto è una nuova richiesta). */
  centraSu?: { lat: number; lng: number; zoom?: number } | null;
  /** Avanzamento del fondo Inghirami (solo quando è attivo). */
  onStatoSfondo?: (stato: StatoSfondo) => void;
  /** Clic destro (o pressione lunga) su un luogo. */
  onMenu?: (l: LuogoMappa, punto: PuntoMappa) => void;
  /** La mappa si sposta: il menu aperto non sta più sul suo punto. */
  onMuovi?: () => void;
  /** Riga del suggerimento che spiega il clic destro. */
  suggerimento?: string;
  firenze?: FirenzeSullaMappa | null;
  inquadra?: Inquadra | null;
  /** La vista è entrata in città o ne è uscita (zoom e posizione). */
  onDentro?: (dentro: boolean) => void;
  /** Clic sul simbolo della città. */
  onApriFirenze?: () => void;
}

/** Zoom con cui la mappa si centra su un luogo. */
export const ZOOM_LUOGO = 12;

/** Da questo zoom i nomi dei gonfaloni ci stanno; prima si scrivono i quartieri. */
const ZOOM_NOMI = 14.5;
/** La carta è chiara in entrambi i temi: il bordo della zona scelta resta scuro. */
const INCHIOSTRO = "#1c1b18";
const senzaAnimazione = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

const inCitta = (m: L.Map) => m.getZoom() >= ZOOM_FIRENZE && m.getBounds().intersects(L.latLngBounds(RIQUADRO_FIRENZE));

function vai(m: L.Map, riquadro: L.LatLngBoundsExpression) {
  if (senzaAnimazione()) m.fitBounds(riquadro, { animate: false });
  else m.flyToBounds(riquadro, { duration: 1.1 });
}

/** Il clic destro si suggerisce solo a chi ha un mouse. */
const colMouse = () => window.matchMedia?.("(hover: hover)").matches ?? false;

function targhetta(testo: string, suggerimento?: string): HTMLElement {
  const nodo = document.createElement("div");
  nodo.textContent = testo;
  if (suggerimento && colMouse()) {
    const riga = document.createElement("div");
    riga.textContent = suggerimento;
    riga.style.opacity = "0.75";
    nodo.append(riga);
  }
  return nodo;
}

const scritta = (testo: string, classe: string) => {
  const nodo = document.createElement("span");
  nodo.textContent = testo;
  nodo.className = classe;
  return L.divIcon({ html: nodo, className: "mappa-scritta", iconSize: [0, 0] });
};

/**
 * Mappa Leaflet: cerchi su canvas (migliaia di luoghi restano fluidi), fondo
 * OpenStreetMap o Inghirami. La mappa si crea una volta; luoghi, colori e
 * fondo si aggiornano senza ricrearla.
 */
export default function MappaLeaflet({ luoghi, colore, sfondo, selezionato, onSeleziona, coloreSelezione, etichetta, centraSu, onStatoSfondo, onMenu, onMuovi, suggerimento, firenze, inquadra, onDentro, onApriFirenze }: Props) {
  const contenitore = useRef<HTMLDivElement>(null);
  const mappa = useRef<L.Map | null>(null);
  const strati = useRef<{ osm: L.TileLayer; inghirami: L.TileLayer.WMS; cerchi: L.LayerGroup; citta: L.LayerGroup } | null>(null);
  const [vista, setVista] = useState<"fuori" | "quartieri" | "nomi">("fuori");
  const dentro = vista !== "fuori";
  const onDentroRef = useRef(onDentro);
  onDentroRef.current = onDentro;
  const onApriRef = useRef(onApriFirenze);
  onApriRef.current = onApriFirenze;
  const onMenuRef = useRef(onMenu);
  onMenuRef.current = onMenu;
  const onMenuGonfaloneRef = useRef(firenze?.onMenu);
  onMenuGonfaloneRef.current = firenze?.onMenu;
  const onMuoviRef = useRef(onMuovi);
  onMuoviRef.current = onMuovi;
  const onScegliRef = useRef(firenze?.onScegli);
  onScegliRef.current = firenze?.onScegli;
  const onSelezionaRef = useRef(onSeleziona);
  onSelezionaRef.current = onSeleziona;
  const onStatoSfondoRef = useRef(onStatoSfondo);
  onStatoSfondoRef.current = onStatoSfondo;

  useEffect(() => {
    if (!contenitore.current) return;
    const m = L.map(contenitore.current, { preferCanvas: true, minZoom: 7, maxZoom: 17, zoomSnap: 0.25 }).fitBounds(TOSCANA);
    m.attributionControl.setPrefix(false);
    const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap contributors",
    });
    const inghirami = new WmsConRiprova(WMS_CASTORE, {
      layers: STRATO_INGHIRAMI,
      format: "image/png",
      transparent: false,
      // Server lento: tile da 512 px dimezzano le richieste.
      tileSize: 512,
      zoomOffset: -1,
      opacity: 0.9,
      attribution: "Regione Toscana, Carta dell'Inghirami (1830)",
    });
    // "load" arriva quando tutte le tile visibili sono finite, anche quelle in errore.
    let caricate = 0;
    inghirami
      .on("loading", () => {
        caricate = 0;
        onStatoSfondoRef.current?.("caricamento");
      })
      .on("tileload", () => {
        caricate++;
      })
      .on("load", () => onStatoSfondoRef.current?.(caricate > 0 ? "pronto" : "errore"));
    const cerchi = L.layerGroup().addTo(m);
    // Sopra il canvas dei cerchi (400), che altrimenti prende i clic; sotto i nomi (600).
    m.createPane("gonfaloni").style.zIndex = "410";
    const citta = L.layerGroup().addTo(m);
    m.on("zoomend moveend", () => setVista(!inCitta(m) ? "fuori" : m.getZoom() >= ZOOM_NOMI ? "nomi" : "quartieri"));
    m.on("movestart zoomstart", () => onMuoviRef.current?.());
    mappa.current = m;
    strati.current = { osm, inghirami, cerchi, citta };
    return () => {
      m.remove();
      mappa.current = null;
      strati.current = null;
    };
  }, []);

  useEffect(() => {
    const m = mappa.current;
    const s = strati.current;
    if (!m || !s) return;
    // La carta attuale resta sempre sotto: dove una tile storica non arriva si vede quella.
    if (!m.hasLayer(s.osm)) s.osm.addTo(m).bringToBack();
    if (sfondo === "inghirami") s.inghirami.addTo(m);
    else m.removeLayer(s.inghirami);
  }, [sfondo]);

  useEffect(() => onDentroRef.current?.(dentro), [dentro]);

  // Sotto le zone la carta si attenua: strade e nomi moderni restano come riferimento.
  useEffect(() => {
    strati.current?.osm.setOpacity(dentro && firenze && CONFINI.size > 0 ? 0.6 : 1);
  }, [dentro, firenze]);

  useEffect(() => {
    if (inquadra && mappa.current) vai(mappa.current, inquadra.cosa === "firenze" ? RIQUADRO_FIRENZE : TOSCANA);
  }, [inquadra]);

  useEffect(() => {
    const s = strati.current;
    if (!s) return;
    s.citta.clearLayers();
    if (!firenze) return;

    if (!dentro || CONFINI.size === 0) {
      const nodo = document.createElement("span");
      nodo.className = "mappa-giglio";
      const img = document.createElement("img");
      img.src = giglio;
      img.alt = "";
      const targa = document.createElement("span");
      targa.textContent = `Firenze ${firenze.numero}`;
      nodo.append(img, targa);
      const simbolo = L.marker(CENTRO_FIRENZE, {
        icon: L.divIcon({ html: nodo, className: "", iconSize: [96, 72], iconAnchor: [48, 28] }),
        zIndexOffset: 1000,
      })
        .on("click", () => onApriRef.current?.())
        .addTo(s.citta);
      const el = simbolo.getElement();
      el?.setAttribute("aria-label", firenze.etichettaSimbolo);
      // Leaflet rende il segnaposto raggiungibile col Tab, ma non lo attiva da tastiera.
      el?.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        onApriRef.current?.();
      });
      return;
    }

    const renderer = L.svg({ pane: "gonfaloni", padding: 0.5 });
    const stile = { pane: "gonfaloni", renderer };
    for (const g of firenze.gonfaloni) {
      const poligono = CONFINI.get(g.id);
      if (!poligono) continue;
      const c = firenze.colore(g);
      const pieno = g.id === firenze.scelto ? 0.85 : firenze.scelto === null ? 0.55 : 0.4;
      L.polygon(poligono, { ...stile, color: "#ffffff", weight: 1.5, fillColor: c, fillOpacity: pieno })
        .on("click", () => onScegliRef.current?.(g.id))
        .on("contextmenu", (e) => {
          L.DomEvent.preventDefault(e.originalEvent);
          if (g.fuochi === 0) return;
          (e.target as L.Polygon).closeTooltip();
          onMenuGonfaloneRef.current?.(g, e.containerPoint);
        })
        .on("mouseover", (e) => (e.target as L.Polygon).setStyle({ fillOpacity: Math.min(0.9, pieno + 0.18) }))
        .on("mouseout", (e) => (e.target as L.Polygon).setStyle({ fillOpacity: pieno }))
        .bindTooltip(() => targhetta(`${g.nome} · ${firenze.fmt(g.fuochi)}`, g.fuochi > 0 ? suggerimento : undefined), { sticky: true, direction: "top" })
        .addTo(s.citta);
    }
    L.polyline(confiniQuartieri(), { ...stile, color: "#ffffff", weight: 4, interactive: false }).addTo(s.citta);
    const scelto = firenze.scelto === null ? undefined : CONFINI.get(firenze.scelto);
    if (scelto) L.polygon(scelto, { ...stile, color: INCHIOSTRO, weight: 3, fill: false, interactive: false }).addTo(s.citta);

    const nomi = { interactive: false, keyboard: false };
    if (vista === "quartieri") {
      for (const q of QUARTIERI) L.marker(ETICHETTA_QUARTIERE[q], { ...nomi, icon: scritta(NOME_QUARTIERE[q], "") }).addTo(s.citta);
    } else {
      for (const g of firenze.gonfaloni) {
        L.marker(g.etichetta, { ...nomi, icon: scritta(g.nome, g.id === firenze.scelto ? "scelto" : "") }).addTo(s.citta);
      }
    }
  }, [firenze, dentro, vista, suggerimento]);

  useEffect(() => {
    if (centraSu) mappa.current?.setView([centraSu.lat, centraSu.lng], centraSu.zoom ?? ZOOM_LUOGO);
  }, [centraSu]);

  useEffect(() => {
    const s = strati.current;
    if (!s) return;
    s.cerchi.clearLayers();
    // Dal più grande al più piccolo: i luoghi piccoli restano cliccabili sopra i grandi.
    for (const l of [...luoghi].sort((a, b) => b.fuochi - a.fuochi)) {
      const c = colore(l);
      const scelto = l.id === selezionato;
      L.circleMarker([l.lat, l.lng], {
        radius: raggio(l.fuochi),
        color: scelto ? coloreSelezione : c,
        weight: scelto ? 3 : 1,
        fillColor: c,
        fillOpacity: scelto ? 0.75 : 0.45,
      })
        .on("click", () => onSelezionaRef.current(l.id))
        .on("contextmenu", (e) => {
          L.DomEvent.preventDefault(e.originalEvent);
          (e.target as L.CircleMarker).closeTooltip();
          onMenuRef.current?.(l, e.containerPoint);
        })
        .bindTooltip(() => targhetta(`${l.nome} · ${l.fuochi}`, suggerimento), { direction: "top" })
        .addTo(s.cerchi);
    }
  }, [luoghi, colore, selezionato, coloreSelezione, suggerimento]);

  return <div ref={contenitore} className="h-full w-full" role="region" aria-label={etichetta} />;
}
