import confini from "../data/confini-terzieri-san-miniato.json";
import { confiniDaGeoJson, inPunti } from "./confini";
import type { DatiCitta } from "./zone";

/**
 * I terzieri di San Miniato (serie 3, piviere 25). Il catasto ne registra due:
 * Castelvecchio non ha una voce, e il suo id negativo non esiste nel database.
 */
export const SAN_MINIATO: DatiCitta = {
  tipo: "terziere",
  zone: [
    // Nel database «Poggiguisi» e «fuori porta».
    { id: 115, nome: "Poggighisi", colore: "--chart-2", etichetta: [43.68035, 10.8585] },
    { id: 116, nome: "Fuoriporta", colore: "--chart-1", etichetta: [43.68015, 10.8481] },
    { id: -1, nome: "Castelvecchio", colore: "--chart-8", etichetta: [43.68038, 10.8527] },
  ],
  confini: confiniDaGeoJson(confini),
  approssimati: confini.approssimati.map(inPunti),
  // La città è larga poco più di un chilometro: da lontano i tre nomi si toccano.
  nomiLontani: [{ nome: "San Miniato", dove: [43.68038, 10.8527] }],
};
