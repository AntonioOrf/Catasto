import express, { Router, type ErrorRequestHandler } from "express";
import { asyncHandler } from "../middlewares/async-handler.js";
import { StatisticheService } from "../services/statistiche.service.js";
import { createLimiter } from "../utils/rate-limit.js";

/**
 * Contatori anonimi del sito (sendBeacon). Chi naviga non aspetta e non legge
 * la risposta: è sempre 204, anche se il conteggio fallisce o viene scartato.
 */
const router = Router();

const limite = createLimiter("visite", { limit: 200, handler: (_req, res) => void res.status(204).end() });
// text/plain: con sendBeacon verso un'altra origine il JSON chiederebbe un preflight.
const leggi = express.json({ type: ["text/plain", "application/json"], limit: "16kb" });

router.post(
  "/",
  limite,
  leggi,
  asyncHandler(async (req, res) => {
    await StatisticheService.registra(req.body, req.ip, req.get("user-agent"));
    res.status(204).end();
  }),
);

const ignora: ErrorRequestHandler = (error, _req, res, _next) => {
  console.warn("⚠️  Visita non contata:", error.message);
  res.status(204).end();
};
router.use(ignora);

export default router;
