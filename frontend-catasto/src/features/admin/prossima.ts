/**
 * Dopo una decisione si passa alla segnalazione che nell'elenco segue quella
 * decisa, saltando le copie chiuse insieme; se era l'ultima, alla precedente.
 */
export function prossima(elenco: readonly number[], decisa: number, chiuse: readonly number[]): number | null {
  const uscite = new Set([decisa, ...chiuse]);
  const posizione = elenco.indexOf(decisa);
  const restano = (ids: readonly number[]) => ids.filter((id) => !uscite.has(id));
  return restano(elenco.slice(posizione + 1))[0] ?? restano(elenco.slice(0, Math.max(posizione, 0))).at(-1) ?? null;
}
