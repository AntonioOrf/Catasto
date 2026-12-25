import confini from "../data/confini-porte-prato.json";
import { confiniDaGeoJson, inPunti } from "./confini";
import type { DatiCitta } from "./zone";

/** Le otto porte di Prato: il catasto conta le famiglie della città per porta. */
export const PRATO: DatiCitta = {
  tipo: "porta",
  zone: [
    { id: 619, nome: "Travaglio", colore: "--chart-1", etichetta: [43.8834, 11.0973] },
    { id: 618, nome: "San Giovanni", colore: "--chart-5", etichetta: [43.8823, 11.0997] },
    { id: 625, nome: "Tiezi", colore: "--chart-3", etichetta: [43.88095, 11.1006] },
    { id: 624, nome: "Capo di Ponte", colore: "--chart-4", etichetta: [43.8788, 11.1007] },
    { id: 623, nome: "A Corte", colore: "--chart-2", etichetta: [43.8774, 11.0977] },
    { id: 622, nome: "Santa Trinita", colore: "--chart-8", etichetta: [43.8776, 11.0943] },
    { id: 621, nome: "Leone o Fuia", colore: "--chart-6", etichetta: [43.87985, 11.0917] },
    { id: 620, nome: "Gualdimare", colore: "--chart-7", etichetta: [43.88225, 11.0938] },
  ],
  confini: confiniDaGeoJson(confini),
  approssimati: confini.approssimati.map(inPunti),
  // La città è larga poco più di un chilometro: da lontano gli otto nomi si toccano.
  nomiLontani: [{ nome: "Prato", dove: [43.8803, 11.0967] }],
};
