import { Request, Response } from "express";
import { z } from "zod";
import {
  SEGNALAZIONE_LIMITS,
  TIPI_SEGNALAZIONE,
  isCampoSegnalabile,
} from "@catasto/shared";
import { isJpeg } from "../utils/jpeg.js";
import { SegnalazioneService } from "../services/segnalazione.service.js";
import { ValidationError } from "../utils/validation.js";

const trimmedText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

const EMAIL_RICHIESTA = "Indica un indirizzo email valido";

const createSchema = z
  .object({
    id_fuoco: z.number().int().positive().nullable().default(null),
    id_registrazione: z.number().int().positive().nullable().default(null),
    tipo: z.enum(TIPI_SEGNALAZIONE),
    // `campo` non è testo libero: è il codice di un dato della scheda, così la
    // moderazione sa esattamente che cosa è contestato.
    campo: z
      .string()
      .refine(isCampoSegnalabile, "Campo non segnalabile")
      .nullable()
      .optional(),
    valore_attuale: trimmedText(SEGNALAZIONE_LIMITS.valore),
    valore_proposto: trimmedText(SEGNALAZIONE_LIMITS.valore),
    note: trimmedText(SEGNALAZIONE_LIMITS.note),
    email: z
      .string({ message: EMAIL_RICHIESTA })
      .trim()
      .max(SEGNALAZIONE_LIMITS.email)
      .email(EMAIL_RICHIESTA),
    immagine: z
      .string()
      .max(Math.ceil(SEGNALAZIONE_LIMITS.immagine / 3) * 4, "L'immagine è troppo grande")
      .transform((v, ctx) => {
        const dati = Buffer.from(v, "base64");
        if (isJpeg(dati)) return dati;
        ctx.addIssue({ code: "custom", message: "L'immagine allegata non è un JPEG valido" });
        return z.NEVER;
      })
      .nullable()
      .optional(),
    website: z.string().max(200).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.tipo === "dato_errato" && !data.campo) {
      ctx.addIssue({
        code: "custom",
        path: ["campo"],
        message: "Indica quale campo è errato",
      });
    }
    // Senza fuoco una segnatura accettata non avrebbe dove essere pubblicata.
    if (data.tipo === "segnatura" && data.id_fuoco === null) {
      ctx.addIssue({
        code: "custom",
        path: ["id_fuoco"],
        message: "Indica il fuoco a cui si riferisce la segnatura",
      });
    }
    // La localizzazione riguarda un luogo della mappa, gli altri tipi un fuoco.
    if (data.tipo === "localizzazione") {
      if (data.id_registrazione === null) {
        ctx.addIssue({
          code: "custom",
          path: ["id_registrazione"],
          message: "Indica il luogo a cui si riferisce la segnalazione",
        });
      }
      if (data.id_fuoco !== null || data.campo) {
        ctx.addIssue({
          code: "custom",
          path: ["id_fuoco"],
          message: "Una segnalazione di localizzazione riguarda un luogo, non un fuoco",
        });
      }
    } else if (data.id_registrazione !== null) {
      ctx.addIssue({
        code: "custom",
        path: ["id_registrazione"],
        message: "Il luogo si indica solo nelle segnalazioni di localizzazione",
      });
    }
    if (data.tipo === "segnatura" && !data.valore_proposto) {
      ctx.addIssue({
        code: "custom",
        path: ["valore_proposto"],
        message: "Indica la segnatura corretta",
      });
    }
    if (data.tipo !== "segnatura" && !data.valore_proposto && !data.note) {
      ctx.addIssue({
        code: "custom",
        path: ["note"],
        message: "Descrivi il problema o proponi un valore corretto",
      });
    }
  });

export const SegnalazioneController = {
  async create(req: Request, res: Response) {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new ValidationError(parsed.error.issues[0]?.message ?? "Segnalazione non valida");
    }

    const creata = await SegnalazioneService.create(parsed.data, req.ip);

    // id === null è l'honeypot: risposta identica a quella di successo, così un
    // bot non può distinguere i campi trappola da quelli reali.
    res.status(201).json({ ...creata, stato: "nuova" });
  },
};
