import type { CookieOptions, NextFunction, Request, Response } from "express";
import type { Redattore } from "@catasto/shared";
import { RedattoreModel } from "../models/redattore.model.js";
import { createLimiter } from "../utils/rate-limit.js";
import { HttpError } from "../utils/validation.js";

export const COOKIE_REDATTORE = "catasto_redattore";

/**
 * Il cookie contiene il token personale. `Strict` e il percorso /api/admin
 * fanno sì che parta solo dal pannello; con `Secure` serve HTTPS (i browser
 * fanno eccezione per localhost).
 */
export const OPZIONI_COOKIE: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "strict",
  path: "/api/admin",
};
export const DURATA_COOKIE_MS = 30 * 24 * 60 * 60 * 1000;

/** Il token è base64url, senza caratteri da decodificare. */
const tokenDaCookie = (req: Request): string | undefined =>
  req
    .get("cookie")
    ?.split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE_REDATTORE}=`))
    ?.slice(COOKIE_REDATTORE.length + 1);

const tokenDaHeader = (req: Request): string | undefined => {
  const header = req.get("authorization") ?? "";
  return header.startsWith("Bearer ") ? header.slice(7) : undefined;
};

/**
 * Unica autenticazione delle rotte /api/admin: cookie del pannello o
 * `Authorization: Bearer`. Il token si cerca nel database a ogni richiesta,
 * così una revoca vale subito.
 */
export const requireRedattore = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const token = tokenDaHeader(req) || tokenDaCookie(req);
    const redattore = token ? await RedattoreModel.findByToken(token) : null;
    if (!redattore) throw new HttpError(401, "Accesso richiesto");
    await RedattoreModel.segnaAccesso(redattore.id);
    res.locals.redattore = redattore;
    next();
  } catch (err) {
    next(err);
  }
};

/** Dopo requireRedattore: le rotte riservate a chi gestisce accessi e sistema. */
export const requireAdmin = (_req: Request, res: Response, next: NextFunction): void => {
  next(redattoreCorrente(res).ruolo === "admin" ? undefined : new HttpError(403, "Operazione riservata agli admin"));
};

export const redattoreCorrente = (res: Response): Redattore => res.locals.redattore;

/**
 * Limite sui tentativi falliti, uno solo per accesso e rotte admin: i token non
 * devono essere indovinabili a forza di richieste.
 */
export const adminLimiter = createLimiter("admin", {
  limit: 100,
  skipSuccessfulRequests: true,
});
