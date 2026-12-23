import { dentroPoligono, type Punto } from "./gonfaloni";
import type { DatiCitta } from "./zone";

/** Nomi delle zone che contengono un punto. */
export const zoneIn = ({ zone, confini }: DatiCitta, dove: Punto): string[] =>
  zone.filter((z) => dentroPoligono(dove, confini.get(z.id)!)).map((z) => z.nome);
