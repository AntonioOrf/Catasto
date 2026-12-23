import croce from "../../../assets/croce-pisana.svg";
import giglio from "../../../assets/giglio-fiorentino.svg";
import { CENTRO_FIRENZE, RIQUADRO_FIRENZE, type Punto } from "./gonfaloni";

/** Città con una vista propria: da lontano un simbolo, da vicino le sue zone. */
export type Citta = "firenze" | "pisa";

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
};

/** Da questo zoom il simbolo lascia il posto alle zone. */
export const ZOOM_CITTA = 13;
