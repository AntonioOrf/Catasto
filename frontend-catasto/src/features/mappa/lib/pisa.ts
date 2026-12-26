import { CAPPELLE_FUORI_MURA_PISA } from "@catasto/shared";
import confini from "../data/confini-quartieri-pisa.json";
import type { DatiCittaACappelle } from "./cappelle";
import { confiniDaGeoJson } from "./confini";

/** I quattro quartieri di Pisa (serie 18). */
export const PISA: DatiCittaACappelle = {
  serie: 18,
  quartieri: [
    { id: 20, nome: "Kinzica", colore: "--chart-4", luoghi: [1310, 1328], etichetta: [43.71317, 10.40075] },
    { id: 21, nome: "Ponte", colore: "--chart-1", luoghi: [1329, 1345], etichetta: [43.71947, 10.39454] },
    { id: 22, nome: "Mezzo", colore: "--chart-2", luoghi: [1346, 1365], etichetta: [43.72154, 10.40417] },
    { id: 23, nome: "Fuori Porta", colore: "--chart-3", luoghi: [1366, 1381], etichetta: [43.71704, 10.40746] },
  ],
  confini: confiniDaGeoJson(confini),
  // «Città di Pisa» e «Cittadini salvatici».
  senzaQuartiere: [1751, 1755],
  fuoriMura: CAPPELLE_FUORI_MURA_PISA,
};
