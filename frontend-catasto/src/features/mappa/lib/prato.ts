import confini from "../data/confini-porte-prato.json";
import { confiniDaGeoJson, inPunti } from "./confini";
import type { DatiCitta } from "./zone";

/** Le otto porte di Prato: il catasto conta le famiglie della città per porta. */
export const PRATO: DatiCitta = {
  tipo: "porta",
  zone: [
    { id: 619, nome: "Travaglio", colore: "--chart-1", etichetta: [43.8836, 11.0971] },
    { id: 618, nome: "San Giovanni", colore: "--chart-5", etichetta: [43.88257, 11.09942] },
    { id: 625, nome: "Tiezi", colore: "--chart-3", etichetta: [43.88095, 11.10057] },
    { id: 624, nome: "Capo di Ponte", colore: "--chart-4", etichetta: [43.87868, 11.10087] },
    { id: 623, nome: "A Corte", colore: "--chart-2", etichetta: [43.87739, 11.09847] },
    { id: 622, nome: "Santa Trinita", colore: "--chart-8", etichetta: [43.87739, 11.09503] },
    { id: 621, nome: "Leone o Fuia", colore: "--chart-6", etichetta: [43.88008, 11.09218] },
    { id: 620, nome: "Gualdimare", colore: "--chart-7", etichetta: [43.88278, 11.09413] },
  ],
  confini: confiniDaGeoJson(confini),
  approssimati: confini.approssimati.map(inPunti),
  // La città è larga poco più di un chilometro: da lontano gli otto nomi si toccano.
  nomiLontani: [{ nome: "Prato", dove: [43.8803, 11.0967] }],
};
