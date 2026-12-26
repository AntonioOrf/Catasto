import confini from "../data/confini-quartieri-pistoia.json";
import type { DatiCittaACappelle } from "./cappelle";
import { confiniDaGeoJson, inPunti } from "./confini";

/** I quattro quartieri di Pistoia (serie 20), che prendono il nome dalle porte delle vecchie mura. */
export const PISTOIA: DatiCittaACappelle = {
  serie: 20,
  quartieri: [
    { id: 30, nome: "Porta Lucchese", colore: "--chart-4", luoghi: [1551, 1557], etichetta: [43.9311, 10.9125] },
    { id: 29, nome: "Porta Guidi", colore: "--chart-3", luoghi: [1543, 1550], etichetta: [43.936, 10.9203] },
    { id: 27, nome: "Porta Caldatica", colore: "--chart-1", luoghi: [1529, 1533], etichetta: [43.9311, 10.9202] },
    { id: 28, nome: "Porta Sant'Andrea", colore: "--chart-2", luoghi: [1534, 1542], etichetta: [43.9359, 10.9131] },
  ],
  confini: confiniDaGeoJson(confini),
  approssimati: confini.approssimati.map(inPunti),
  senzaQuartiere: [],
  fuoriMura: [],
};
