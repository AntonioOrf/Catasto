import { Request, Response } from "express";
import { z } from "zod";
import {
  MOTIVO_MAX,
  NOME_REDATTORE_MAX,
  PERIODI,
  RUOLI,
  SEGNALAZIONE_LIMITS,
  STATI_SEGNALAZIONE,
  TIPI_SEGNALAZIONE,
  type Periodo,
} from "@catasto/shared";
import {
  COOKIE_REDATTORE,
  DURATA_COOKIE_MS,
  OPZIONI_COOKIE,
  redattoreCorrente,
} from "../middlewares/redattore.middleware.js";
import { RedattoreModel } from "../models/redattore.model.js";
import { invalidateCaches } from "../services/cache-sync.service.js";
import { CorrezioneService } from "../services/correzione.service.js";
import { RedattoreService } from "../services/redattore.service.js";
import { SegnalazioneService } from "../services/segnalazione.service.js";
import { SistemaService } from "../services/sistema.service.js";
import { StatisticheService } from "../services/statistiche.service.js";
import { HttpError, parseNumericId, ValidationError } from "../utils/validation.js";

const accessoSchema = z.object({ token: z.string().trim().min(1).max(200) });

// Come per la ricerca, un filtro non valido vale come assente.
const elencoSchema = z.object({
  stato: z.enum(STATI_SEGNALAZIONE).optional().catch(undefined),
  tipo: z.enum(TIPI_SEGNALAZIONE).optional().catch(undefined),
  q: z.string().trim().max(100).optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(100_000).catch(1),
});
const PER_PAGINA = 50;

const decisioneSchema = z.object({
  stato: z.enum(STATI_SEGNALAZIONE),
  stato_atteso: z.enum(STATI_SEGNALAZIONE),
  nota_interna: z
    .string()
    .trim()
    .max(SEGNALAZIONE_LIMITS.nota_interna)
    .transform((v) => v || null)
    .nullable()
    .optional(),
  chiudi_copie: z.boolean().optional(),
});

const grezzo = z.union([z.string().max(255), z.number(), z.null()]);
const correzioneSchema = z.object({
  modifiche: z.array(z.object({ campo: z.string().max(64), prima: grezzo, dopo: grezzo })).min(1).max(300),
  motivo: z.string().trim().min(1).max(MOTIVO_MAX),
  id_segnalazione: z.number().int().positive().nullable().optional(),
});

const nome = z.string().trim().min(1).max(NOME_REDATTORE_MAX);
const nuovoRedattoreSchema = z.object({ nome, ruolo: z.enum(RUOLI) });
// Riattivare passa da un token nuovo: qui `attivo` può solo spegnersi.
const patchRedattoreSchema = z
  .object({ nome, ruolo: z.enum(RUOLI), attivo: z.literal(false) })
  .partial()
  .strict()
  .refine((p) => Object.keys(p).length > 0);
const statisticheSchema = z.object({
  giorni: z.coerce
    .number()
    .refine((n): n is Periodo => (PERIODI as readonly number[]).includes(n))
    .catch(30),
});

const autore = (res: Response) => ({ idRedattore: redattoreCorrente(res).id });
const impostaCookie = (res: Response, token: string) =>
  res.cookie(COOKIE_REDATTORE, token, { ...OPZIONI_COOKIE, maxAge: DURATA_COOKIE_MS });

export const AdminController = {
  async accedi(req: Request, res: Response) {
    const parsed = accessoSchema.safeParse(req.body);
    const redattore = parsed.success ? await RedattoreModel.findByToken(parsed.data.token) : null;
    if (!parsed.success || !redattore) throw new HttpError(401, "Token non valido o revocato");
    impostaCookie(res, parsed.data.token);
    res.json({ data: redattore });
  },

  sessione(_req: Request, res: Response) {
    res.json({ data: redattoreCorrente(res) });
  },

  esci(_req: Request, res: Response) {
    res.clearCookie(COOKIE_REDATTORE, OPZIONI_COOKIE);
    res.json({ ok: true });
  },

  async elencoSegnalazioni(req: Request, res: Response) {
    const { page, ...filtri } = elencoSchema.parse(req.query);
    res.json(await SegnalazioneService.elenco(filtri, page, PER_PAGINA));
  },

  async dettaglioSegnalazione(req: Request, res: Response) {
    res.json({ data: await SegnalazioneService.dettaglio(parseNumericId(req.params.id, "segnalazione id")) });
  },

  async immagineSegnalazione(req: Request, res: Response) {
    const dati = await SegnalazioneService.immagine(parseNumericId(req.params.id, "segnalazione id"));
    if (!dati) throw new HttpError(404, "Nessuna immagine per questa segnalazione");
    res.type("image/jpeg").send(dati);
  },

  async decidiSegnalazione(req: Request, res: Response) {
    const id = parseNumericId(req.params.id, "segnalazione id");
    const parsed = decisioneSchema.safeParse(req.body);
    if (!parsed.success) throw new ValidationError("Decisione non valida: controlla stato e lunghezza della nota");
    const { stato, stato_atteso, nota_interna, chiudi_copie } = parsed.data;
    const data = await SegnalazioneService.updateStato(id, stato, {
      autore: autore(res),
      statoAtteso: stato_atteso,
      notaInterna: nota_interna,
      chiudiCopie: chiudi_copie,
    });
    res.json({ data });
  },

  async fuocoCorreggibile(req: Request, res: Response) {
    res.json({ data: await CorrezioneService.leggi(parseNumericId(req.params.id, "fuoco id")) });
  },

  async correggiFuoco(req: Request, res: Response) {
    const id = parseNumericId(req.params.id, "fuoco id");
    const parsed = correzioneSchema.safeParse(req.body);
    if (!parsed.success) throw new ValidationError("Correzione non valida: servono almeno una modifica e il motivo");
    await CorrezioneService.applica(id, parsed.data, autore(res));
    res.json({ data: await CorrezioneService.leggi(id) });
  },

  async elencoModifiche(req: Request, res: Response) {
    const { q, page } = elencoSchema.parse(req.query);
    res.json(await CorrezioneService.modifiche(q, page, PER_PAGINA));
  },

  async statistiche(req: Request, res: Response) {
    const { giorni } = statisticheSchema.parse(req.query);
    res.json({ data: await StatisticheService.leggi(giorni, redattoreCorrente(res).ruolo === "admin") });
  },

  async qualitaDati(_req: Request, res: Response) {
    res.json({ data: await StatisticheService.qualita() });
  },

  async elencoRedattori(_req: Request, res: Response) {
    res.json(await RedattoreService.elenco());
  },

  async creaRedattore(req: Request, res: Response) {
    const parsed = nuovoRedattoreSchema.safeParse(req.body);
    if (!parsed.success) throw new ValidationError(`Servono un nome (al massimo ${NOME_REDATTORE_MAX} caratteri) e un ruolo`);
    res.status(201).json({ data: await RedattoreService.crea(parsed.data.nome, parsed.data.ruolo, autore(res)) });
  },

  async aggiornaRedattore(req: Request, res: Response) {
    const id = parseNumericId(req.params.id, "redattore id");
    const parsed = patchRedattoreSchema.safeParse(req.body);
    if (!parsed.success) throw new ValidationError("Modifica non valida: controlla nome e ruolo");
    await RedattoreService.aggiorna(id, parsed.data, autore(res));
    res.json({ ok: true });
  },

  async eliminaRedattore(req: Request, res: Response) {
    await RedattoreService.elimina(parseNumericId(req.params.id, "redattore id"), autore(res));
    res.json({ ok: true });
  },

  async nuovoToken(req: Request, res: Response) {
    const id = parseNumericId(req.params.id, "redattore id");
    const data = await RedattoreService.nuovoToken(id, autore(res));
    // Chi cambia il proprio token resta collegato su questo browser.
    if (id === redattoreCorrente(res).id) impostaCookie(res, data.token);
    res.json({ data });
  },

  async sistema(_req: Request, res: Response) {
    res.json({ data: await SistemaService.stato() });
  },

  // Con più istanze l'invalidazione arriva anche alle altre, entro
  // SYNC_INTERVAL_MS: vedi cache-sync.service.ts.
  async svuotaCache(_req: Request, res: Response) {
    await invalidateCaches();
    res.json({ ok: true });
  },
};
