import { Request, Response, NextFunction } from "express";
import { isQueryTimeout } from "../config/query-timeout.js";
import { HttpError } from "../utils/validation.js";

export const notFoundHandler = (_req: Request, res: Response) => {
  res.status(404).json({ error: "Risorsa non trovata" });
};

export const errorHandler = (
  error: any,
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  // Query interrotta dal tempo massimo: chi cerca può rimediare, quindi è un
  // 4xx con un messaggio leggibile e non un 500.
  const err = isQueryTimeout(error)
    ? new HttpError(422, "La ricerca richiede troppo tempo. Restringi i filtri e riprova.")
    : error;

  // Risposta già iniziata (es. un export in streaming): non si può più
  // mandare un JSON. L'handler di default di Express chiude la connessione,
  // così il client vede un download fallito e non un file troncato in silenzio.
  if (res.headersSent) {
    console.error("❌ Error dopo l'invio degli header:", err?.stack ?? err);
    next(err);
    return;
  }

  // body-parser e altri middleware usano `status` o `statusCode`.
  const rawStatus = Number(err?.status ?? err?.statusCode);
  const statusCode = rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;
  const isServerError = statusCode >= 500;
  const isProduction = process.env.NODE_ENV === "production";

  // Gli stack servono solo per i 5xx: un 400 di validazione è un input
  // sbagliato del client, non un problema da indagare.
  if (isServerError) {
    console.error("❌ Error:", err?.stack ?? err);
  } else {
    console.warn(`⚠️  ${statusCode}: ${err?.message}`);
  }

  // 4xx messages (validation, not-found, etc.) are written by us and are
  // safe/useful to show. 5xx messages can leak internals (DB errors, stack
  // traces from third-party calls) so they're masked in production.
  const message =
    isServerError && isProduction
      ? "Internal Server Error"
      : err?.message || "Internal Server Error";

  res.status(statusCode).json({
    error: message,
    stack: isProduction ? undefined : err?.stack,
  });
};
