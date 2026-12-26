import croce from "../../../assets/croce-pisana.svg";
import giglio from "../../../assets/giglio-fiorentino.svg";
import grifone from "../../../assets/grifone-volterrano.svg";
import scacchi from "../../../assets/scacchi-pistoiesi.svg";
import leone from "../../../assets/leone-samminiatese.svg";
import gigli from "../../../assets/gigli-pratesi.svg";
import { CENTRO_FIRENZE, RIQUADRO_FIRENZE, type Punto } from "./gonfaloni";

/** Città con una vista propria: da lontano un simbolo, da vicino le sue zone. */
export type Citta = "firenze" | "pisa" | "volterra" | "sanMiniato" | "prato" | "pistoia";

export const CITTA: Record<Citta, { nome: string; simbolo: string; centro: Punto; riquadro: [Punto, Punto] }> = {
  firenze: { nome: "Firenze", simbolo: giglio, centro: CENTRO_FIRENZE, riquadro: RIQUADRO_FIRENZE },
  pisa: {
    nome: "Pisa",
    simbolo: croce,
    centro: [43.7167, 10.4],
    riquadro: [
      [43.7091, 10.3869],
      [43.7255, 10.4131],
    ],
  },
  volterra: {
    nome: "Volterra",
    simbolo: grifone,
    centro: [43.4018, 10.8605],
    riquadro: [
      [43.3985, 10.844],
      [43.419, 10.869],
    ],
  },
  sanMiniato: {
    nome: "San Miniato",
    simbolo: leone,
    centro: [43.67965, 10.85171],
    riquadro: [
      [43.6772, 10.8448],
      [43.6831, 10.8633],
    ],
  },
  prato: {
    nome: "Prato",
    simbolo: gigli,
    centro: [43.8803, 11.0967],
    riquadro: [
      [43.8757, 11.0888],
      [43.8858, 11.1042],
    ],
  },
  pistoia: {
    nome: "Pistoia",
    simbolo: scacchi,
    centro: [43.9333, 10.9168],
    riquadro: [
      [43.9284, 10.9072],
      [43.939, 10.9254],
    ],
  },
};

/** Da questo zoom il simbolo lascia il posto alle zone. */
export const ZOOM_CITTA = 13;
