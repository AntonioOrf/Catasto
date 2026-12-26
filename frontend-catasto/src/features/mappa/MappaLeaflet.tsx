import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { LuogoMappa } from "@catasto/shared";
import { CITTA, ZOOM_CITTA, type Citta } from "./lib/citta";
import type { Punto } from "./lib/gonfaloni";
import { RIGATURA } from "./lib/zone";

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
/** Confini della regione, dalla Lunigiana all'Argentario: la mappa non si sposta e non si allontana oltre. */
const LIMITI: L.LatLngBoundsExpression = [
  [42.35, 9.65],
  [44.5, 12.4],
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

/** Gonfalone, quartiere, contrada, terziere o porta, già con il suo colore. */
export interface ZonaSullaMappa {
  id: number;
  nome: string;
  fuochi: number;
  /** Numero con la sua unità, da scrivere accanto al nome. */
  conteggio: string;
  colore: string;
  confine: Punto[];
  /** Dove scrivere il nome. */
  etichetta: Punto;
  /** Il catasto non registra la zona: è rigata, e al posto del numero c'è questo testo. */
  senzaDati?: string;
}

/** Una città: simbolo unico da lontano, le sue zone da vicino. */
export interface CittaSullaMappa {
  citta: Citta;
  /** Vuote se mancano i confini: resta il simbolo. */
  zone: ZonaSullaMappa[];
  /** Tratti di confine da disegnare più spessi. */
  bordi?: [Punto, Punto][];
  /** Tratti di confine incerti, da tratteggiare. */
  approssimati?: Punto[][];
  /** Nomi da scrivere finché quelli delle zone non ci stanno. */
  nomiLontani?: { nome: string; dove: Punto }[];
  scelto: number | null;
  onScegli: (id: number) => void;
  /** Clic destro su una zona. */
  onMenu: (id: number, punto: PuntoMappa) => void;
  /** Numero già formattato e nome accessibile del simbolo. */
  numero: string;
  etichettaSimbolo: string;
}

/** Richiesta di inquadratura: ogni nuovo oggetto è una nuova richiesta. */
export type Inquadra = { cosa: Citta | "toscana" };

interface Props {
  luoghi: LuogoMappa[];
  /** Colore concreto (#rrggbb) di ogni luogo. */
  colore: (l: LuogoMappa) => string;
  /** Raggio in pixel del cerchio di ogni luogo. */
  raggio: (l: LuogoMappa) => number;
  /** Numero con la sua unità, da scrivere accanto al nome del luogo. */
  conteggio: (l: LuogoMappa) => string;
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
  /** Stabile fra un disegno e l'altro: a ogni nuovo elenco le città si ridisegnano. */
  citta?: CittaSullaMappa[];
  inquadra?: Inquadra | null;
  /** La vista è entrata in una città o ne è uscita (zoom e posizione). */
  onDentro?: (dentro: Citta | null) => void;
  /** Clic sul simbolo di una città. */
  onApriCitta?: (citta: Citta) => void;
}

/** Zoom con cui la mappa si centra su un luogo: abbastanza vicino da leggere i nomi delle frazioni e dei poderi intorno. */
const ZOOM_LUOGO = 15;
/** Raggio minimo in pixel del luogo selezionato: i più piccoli, di 3 px, non si troverebbero. */
const RAGGIO_SCELTO = 9;

/** Da questo zoom ci stanno i nomi di tutte le zone; prima si scrivono i `nomiLontani`. */
const ZOOM_NOMI = 14.5;
/** La carta è chiara in entrambi i temi: il bordo della zona scelta resta scuro. */
const INCHIOSTRO = "#1c1b18";
/** Rigatura delle zone senza dati, disegnata una volta accanto alla mappa. */
const senzaAnimazione = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

const cittaInVista = (m: L.Map): Citta | null =>
  m.getZoom() < ZOOM_CITTA
    ? null
    : ((Object.keys(CITTA) as Citta[]).find((c) => m.getBounds().intersects(L.latLngBounds(CITTA[c].riquadro))) ?? null);

/** Lo zoom minimo è quello in cui la regione sta tutta nel riquadro: dipende dalla sua misura. */
function limitaZoom(m: L.Map) {
  const { x, y } = m.getSize();
  if (x === 0 || y === 0) return;
  // getBoundsZoom non scende sotto il minimo in vigore: senza azzerarlo potrebbe solo salire.
  m.options.minZoom = 0;
  m.setMinZoom(m.getBoundsZoom(LIMITI));
}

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

const NESSUNA: CittaSullaMappa[] = [];

/**
 * Mappa Leaflet: cerchi su canvas (migliaia di luoghi restano fluidi), fondo
 * OpenStreetMap o Inghirami. La mappa si crea una volta; luoghi, colori e
 * fondo si aggiornano senza ricrearla.
 */
export default function MappaLeaflet({ luoghi, colore, raggio, conteggio, sfondo, selezionato, onSeleziona, coloreSelezione, etichetta, centraSu, onStatoSfondo, onMenu, onMuovi, suggerimento, citta = NESSUNA, inquadra, onDentro, onApriCitta }: Props) {
  const contenitore = useRef<HTMLDivElement>(null);
  const mappa = useRef<L.Map | null>(null);
  const strati = useRef<{ osm: L.TileLayer; inghirami: L.TileLayer.WMS; cerchi: L.LayerGroup; zone: L.LayerGroup } | null>(null);
  const [dentro, setDentro] = useState<Citta | null>(null);
  const [vicino, setVicino] = useState(false);
  const onDentroRef = useRef(onDentro);
  onDentroRef.current = onDentro;
  const onApriRef = useRef(onApriCitta);
  onApriRef.current = onApriCitta;
  const onMenuRef = useRef(onMenu);
  onMenuRef.current = onMenu;
  const onMuoviRef = useRef(onMuovi);
  onMuoviRef.current = onMuovi;
  const onSelezionaRef = useRef(onSeleziona);
  onSelezionaRef.current = onSeleziona;
  const onStatoSfondoRef = useRef(onStatoSfondo);
  onStatoSfondoRef.current = onStatoSfondo;

  useEffect(() => {
    if (!contenitore.current) return;
    const m = L.map(contenitore.current, { preferCanvas: true, maxZoom: 17, zoomSnap: 0.25, maxBounds: LIMITI, maxBoundsViscosity: 1 }).fitBounds(TOSCANA);
    limitaZoom(m);
    m.on("resize", () => limitaZoom(m));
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
    m.createPane("zone").style.zIndex = "410";
    // Il luogo selezionato sta sopra le zone: dentro una città resterebbe coperto.
    m.createPane("scelto").style.zIndex = "420";
    const zone = L.layerGroup().addTo(m);
    m.on("zoomend moveend", () => {
      setDentro(cittaInVista(m));
      setVicino(m.getZoom() >= ZOOM_NOMI);
    });
    m.on("movestart zoomstart", () => onMuoviRef.current?.());
    mappa.current = m;
    strati.current = { osm, inghirami, cerchi, zone };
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
    strati.current?.osm.setOpacity(citta.some((c) => c.citta === dentro && c.zone.length > 0) ? 0.6 : 1);
  }, [dentro, citta]);

  useEffect(() => {
    if (inquadra && mappa.current) vai(mappa.current, inquadra.cosa === "toscana" ? TOSCANA : CITTA[inquadra.cosa].riquadro);
  }, [inquadra]);

  useEffect(() => {
    const s = strati.current;
    if (!s) return;
    s.zone.clearLayers();
    for (const c of citta) {
      if (c.citta === dentro && c.zone.length > 0) disegnaZone(c, s.zone);
      else disegnaSimbolo(c, s.zone);
    }

    function disegnaSimbolo(c: CittaSullaMappa, strato: L.LayerGroup) {
      const { nome, simbolo, centro } = CITTA[c.citta];
      const nodo = document.createElement("span");
      nodo.className = "mappa-stemma";
      const img = document.createElement("img");
      img.src = simbolo;
      img.alt = "";
      const targa = document.createElement("span");
      targa.textContent = `${nome} ${c.numero}`;
      nodo.append(img, targa);
      const segnaposto = L.marker(centro, {
        icon: L.divIcon({ html: nodo, className: "", iconSize: [96, 72], iconAnchor: [48, 28] }),
        zIndexOffset: 1000,
      })
        .on("click", () => onApriRef.current?.(c.citta))
        .addTo(strato);
      const el = segnaposto.getElement();
      el?.setAttribute("aria-label", c.etichettaSimbolo);
      // Leaflet rende il segnaposto raggiungibile col Tab, ma non lo attiva da tastiera.
      el?.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        onApriRef.current?.(c.citta);
      });
    }

    function disegnaZone(c: CittaSullaMappa, strato: L.LayerGroup) {
      const stile = { pane: "zone", renderer: L.svg({ pane: "zone", padding: 0.5 }) };
      for (const z of c.zone) {
        const pieno = z.id === c.scelto ? 0.85 : c.scelto === null ? 0.55 : 0.4;
        L.polygon(z.confine, { ...stile, color: "#ffffff", weight: 1.5, fillColor: z.senzaDati ? `url(#${RIGATURA})` : z.colore, fillOpacity: pieno })
          .on("click", () => c.onScegli(z.id))
          .on("contextmenu", (e) => {
            L.DomEvent.preventDefault(e.originalEvent);
            if (z.fuochi === 0) return;
            (e.target as L.Polygon).closeTooltip();
            c.onMenu(z.id, e.containerPoint);
          })
          .on("mouseover", (e) => (e.target as L.Polygon).setStyle({ fillOpacity: Math.min(0.9, pieno + 0.18) }))
          .on("mouseout", (e) => (e.target as L.Polygon).setStyle({ fillOpacity: pieno }))
          .bindTooltip(() => targhetta(`${z.nome} · ${z.senzaDati ?? z.conteggio}`, z.fuochi > 0 ? suggerimento : undefined), { sticky: true, direction: "top" })
          .addTo(strato);
      }
      if (c.bordi) L.polyline(c.bordi, { ...stile, color: "#ffffff", weight: 4, interactive: false }).addTo(strato);
      if (c.approssimati) L.polyline(c.approssimati, { ...stile, color: INCHIOSTRO, weight: 1.5, dashArray: "4 5", interactive: false }).addTo(strato);
      const scelta = c.zone.find((z) => z.id === c.scelto);
      if (scelta) L.polygon(scelta.confine, { ...stile, color: INCHIOSTRO, weight: 3, fill: false, interactive: false }).addTo(strato);

      const nomi = { interactive: false, keyboard: false };
      if (c.nomiLontani && !vicino) {
        for (const { nome, dove } of c.nomiLontani) L.marker(dove, { ...nomi, icon: scritta(nome, "") }).addTo(strato);
      } else {
        for (const z of c.zone) L.marker(z.etichetta, { ...nomi, icon: scritta(z.nome, z === scelta ? "scelto" : "") }).addTo(strato);
      }
    }
  }, [citta, dentro, vicino, suggerimento]);

  useEffect(() => {
    if (centraSu) mappa.current?.setView([centraSu.lat, centraSu.lng], centraSu.zoom ?? ZOOM_LUOGO);
  }, [centraSu]);

  useEffect(() => {
    const s = strati.current;
    if (!s) return;
    s.cerchi.clearLayers();
    // Dal più grande al più piccolo: i luoghi piccoli restano cliccabili sopra i grandi.
    for (const l of [...luoghi].sort((a, b) => raggio(b) - raggio(a))) {
      const c = colore(l);
      const scelto = l.id === selezionato;
      const r = scelto ? Math.max(RAGGIO_SCELTO, raggio(l)) : raggio(l);
      L.circleMarker([l.lat, l.lng], {
        ...(scelto && { pane: "scelto", renderer: L.svg({ pane: "scelto" }) }),
        radius: r,
        color: scelto ? coloreSelezione : c,
        weight: scelto ? 3 : 1,
        fillColor: c,
        fillOpacity: scelto ? 0.75 : 0.45,
      })
        .on("click", () => onSelezionaRef.current(l.id))
        .on("contextmenu", (e) => {
          L.DomEvent.preventDefault(e.originalEvent);
          if (!scelto) (e.target as L.CircleMarker).closeTooltip();
          onMenuRef.current?.(l, e.containerPoint);
        })
        // Il nome del luogo selezionato resta scritto, senza passarci sopra.
        .bindTooltip(() => targhetta(`${l.nome} · ${conteggio(l)}`, scelto ? undefined : suggerimento), {
          direction: "top",
          ...(scelto && { permanent: true, offset: [0, -r] }),
        })
        .addTo(s.cerchi);
    }
  }, [luoghi, colore, raggio, conteggio, selezionato, coloreSelezione, suggerimento]);

  return (
    <>
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <pattern id={RIGATURA} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill="#d8d4c9" />
          <rect width="3" height="8" fill="#737068" />
        </pattern>
      </svg>
      <div ref={contenitore} className="h-full w-full" role="region" aria-label={etichetta} />
    </>
  );
}
