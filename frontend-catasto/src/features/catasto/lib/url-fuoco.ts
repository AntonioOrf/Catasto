const FUOCO = "fuoco";

/** Link alla scheda di un solo fuoco nella pagina di consultazione. */
export const urlFuoco = (id: number): string => `/?${FUOCO}=${id}`;

export const fuocoDaUrl = (params: URLSearchParams): number | null => {
  const id = params.get(FUOCO) ?? "";
  return /^[1-9]\d{0,8}$/.test(id) ? Number(id) : null;
};

export const senzaFuoco = (params: URLSearchParams): URLSearchParams => {
  const next = new URLSearchParams(params);
  next.delete(FUOCO);
  return next;
};
