import express, { Router, type Request } from "express";
import { SEGNALAZIONE_LIMITS } from "@catasto/shared";
import { createLimiter } from "../utils/rate-limit.js";
import { SegnalazioneController } from "../controllers/segnalazione.controller.js";
import { asyncHandler } from "../middlewares/async-handler.js";

const router = Router();

// Unica rotta pubblica in scrittura del progetto: limite molto più stretto del
// traffico di lettura, e separato per non consumare la quota della ricerca.
const segnalazioneLimiter = createLimiter("segnalazioni", {
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: { error: "Troppe segnalazioni inviate. Riprova tra un'ora." },
});

// Immagine in base64 (4/3 dei byte) più i testi.
const invioJson = express.json({ limit: Math.ceil((SEGNALAZIONE_LIMITS.immagine * 4) / 3) + 64 * 1024 });

/** La sola richiesta che app.ts non legge col limite generale. */
export const isInvioSegnalazione = (req: Request): boolean =>
  req.method === "POST" && /^\/api\/segnalazioni\/?$/i.test(req.path);

router.post("/", segnalazioneLimiter, invioJson, asyncHandler(SegnalazioneController.create));

export default router;
