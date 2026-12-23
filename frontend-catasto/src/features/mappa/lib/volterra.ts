import confini from "../data/confini-contrade-volterra.json";
import { confiniDaGeoJson, inPunti } from "./confini";
import type { DatiCitta } from "./zone";

/** Le otto contrade di Volterra (serie 32). */
export const VOLTERRA: DatiCitta = {
  tipo: "contrada",
  zone: [
    { id: 1712, nome: "Piazza", colore: "--chart-2", etichetta: [43.4012, 10.8605] },
    { id: 1711, nome: "Sant'Agnolo", colore: "--chart-1", etichetta: [43.4055, 10.8612] },
    { id: 1710, nome: "Porta a Selci", colore: "--chart-3", etichetta: [43.40085, 10.8652] },
    { id: 1713, nome: "Borgo Santa Maria", colore: "--chart-4", etichetta: [43.4028, 10.8576] },
    { id: 1716, nome: "San Giusto", colore: "--chart-7", etichetta: [43.4136, 10.8488] },
    { id: 1714, nome: "Santo Stefano", colore: "--chart-5", etichetta: [43.4051, 10.8538] },
    { id: 1717, nome: "Montebradoni", colore: "--chart-8", etichetta: [43.4172, 10.8531] },
    { id: 1715, nome: "Prato Marzio", colore: "--chart-6", etichetta: [43.409, 10.8508] },
  ],
  confini: confiniDaGeoJson(confini),
  approssimati: confini.approssimati.map(inPunti),
  // Fuochi registrati come «Città di Volterra».
  senzaZona: 1752,
};
