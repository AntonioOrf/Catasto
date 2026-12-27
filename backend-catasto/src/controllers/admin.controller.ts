import { Request, Response } from "express";
import { z } from "zod";
import { MOTIVO_MAX, SEGNALAZIONE_LIMITS, STATI_SEGNALAZIONE, TIPI_SEGNALAZIONE } from "@catasto/shared";
import {
  COOKIE_REDATTORE,
  DURATA_COOKIE_MS,
  OPZIONI_COOKIE,
  redattoreCorrente,
} from "../middlewares/redattore.middleware.js";
import { RedattoreModel } from "../models/redattore.model.js";
import { invalidateCaches } from "../services/cache-sync.service.js";
import { CorrezioneService } from "../services/correzione.service.js";
import { SegnalazioneService } from "../services/segnalazione.service.js";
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

export const AdminController = {
  async accedi(req: Request, res: Response) {
    const parsed = accessoSchema.safeParse(req.body);
    const redattore = parsed.success ? await RedattoreModel.findByToken(parsed.data.token) : null;
    if (!parsed.success || !redattore) throw new HttpError(401, "Token non valido o revocato");
    res.cookie(COOKIE_REDATTORE, parsed.data.token, { ...OPZIONI_COOKIE, maxAge: DURATA_COOKIE_MS });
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
      autore: { idRedattore: redattoreCorrente(res).id },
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
    await CorrezioneService.applica(id, parsed.data, { idRedattore: redattoreCorrente(res).id });
    res.json({ data: await CorrezioneService.leggi(id) });
  },

  async elencoModifiche(req: Request, res: Response) {
    const { q, page } = elencoSchema.parse(req.query);
    res.json(await CorrezioneService.modifiche(q, page, PER_PAGINA));
  },

  // Con più istanze l'invalidazione arriva anche alle altre, entro
  // SYNC_INTERVAL_MS: vedi cache-sync.service.ts.
  async svuotaCache(_req: Request, res: Response) {
    await invalidateCaches();
    res.json({ ok: true });
  },
};
