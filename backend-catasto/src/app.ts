import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import dotenv from "dotenv";
import { errorHandler, notFoundHandler } from "./middlewares/error.middleware.js";
import pool from "./config/db.js";
import catastoRoutes from "./routes/catasto.routes.js";
import filterRoutes from "./routes/filter.routes.js";
import parentiRoutes from "./routes/parenti.routes.js";
import mestieriRoutes from "./routes/mestieri.routes.js";
import segnalazioneRoutes, { isInvioSegnalazione } from "./routes/segnalazione.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import visiteRoutes from "./routes/visite.routes.js";
import mappaRoutes from "./routes/mappa.routes.js";
import { parseTrustProxy } from "./utils/trust-proxy.js";
import { serveFrontend } from "./static.js";
import { createLimiter } from "./utils/rate-limit.js";
import { cacheSyncMiddleware } from "./services/cache-sync.service.js";
import { isCacheShared } from "./config/shared-state.js";
import { verificaSegreti } from "./config/segreti.js";

dotenv.config({ quiet: true });
verificaSegreti();

const app = express();

// TRUST_PROXY = numero di proxy davanti al server (1 con il solo nginx del
// compose). Serve a req.ip: senza, rate limit e hash anti-abuso vedrebbero
// tutti lo stesso IP del reverse proxy. Non attivarlo "a fiducia": con
// trust proxy attivo senza un proxy reale il client può falsificare
// X-Forwarded-For e aggirare i limiti.
const trustProxy = parseTrustProxy(process.env.TRUST_PROXY);
if (trustProxy !== undefined) {
  app.set("trust proxy", trustProxy);
}

// CORS_ORIGIN: comma-separated list of allowed origins for production.
// Left unset, CORS stays open (current behavior) so this doesn't silently
// break an existing deployment - set it to lock the API down to the real
// frontend origin(s).
// Stringa vuota = non impostata (docker compose la passa cosi' quando manca).
const corsOrigin = process.env.CORS_ORIGIN || undefined;
if (!corsOrigin && process.env.NODE_ENV === "production") {
  console.warn("⚠️  CORS_ORIGIN is not set - the API accepts requests from any origin.");
}
const allowedOrigins = corsOrigin?.split(",").map((o) => o.trim());

// Middlewares
// crossOriginResourcePolicy defaults to "same-origin", which would make
// browsers block every response to the frontend (a different origin) even
// with CORS enabled - "cross-origin" restores that.
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
// Il nome dei file di export sta in Content-Disposition: un frontend su
// un'altra origine (es. Vercel) lo legge solo se esposto.
app.use(cors({ origin: allowedOrigins ?? true, exposedHeaders: ["Content-Disposition", "X-Export-Total"] }));
app.use(compression() as any);
// Limite esplicito: i body accettati sono un AST di ricerca o una segnalazione,
// entrambi nell'ordine dei KB. Il default di express (100kb) è già stretto, ma
// tenerlo scritto documenta l'intento.
// Solo l'invio di una segnalazione può portare un'immagine, e ha il suo limite
// nella rotta: dopo il rate limit, così un body grande non si legge a vuoto.
const jsonPiccolo = express.json({ limit: "64kb" });
app.use((req, res, next) => (isInvioSegnalazione(req) ? next() : jsonPiccolo(req, res, next)));

// Il pannello è fuori da questo limite: si rilegge da solo ogni pochi secondi e
// due redattori sulla stessa rete lo supererebbero. Ha il suo, sui soli
// tentativi falliti (adminLimiter). Anche i contatori delle visite ne hanno uno loro.
const apiLimiter = createLimiter("api", { limit: 300, skip: (req) => /^\/(admin|visite)(\/|$)/.test(req.path) });
app.use("/api", apiLimiter);

// Con più istanze (SHARED_STATE=cache o mysql) le cache in memoria si allineano
// all'invalidazione fatta su un'altra istanza: vedi cache-sync.service.ts.
if (isCacheShared()) app.use("/api", cacheSyncMiddleware);

// STATIC_DIR = cartella della build del frontend. Impostata nell'immagine
// Docker unica, dove lo stesso processo serve sito e API; vuota in sviluppo
// e su Vercel (lì il frontend lo serve la piattaforma).
const staticDir = process.env.STATIC_DIR || undefined;

// Routes
if (!staticDir) {
  app.get("/", (_req, res) => {
    res.send("Catasto API is running! 🚀");
  });
}

// Due controlli distinti, per gli orchestratori (Kubernetes, OpenShift,
// systemd, monitoraggi):
// - /health/live: il processo risponde. Non tocca il DB, così un database
//   irraggiungibile non fa riavviare in loop tutte le istanze;
// - /health/ready (e /health, storico, usato dall'HEALTHCHECK del Dockerfile):
//   il processo può servire richieste, cioè il DB risponde.
app.get("/health/live", (_req, res) => {
  res.json({ status: "ok" });
});

const readiness: express.RequestHandler = async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", db: "up" });
  } catch {
    res.status(503).json({ status: "error", db: "down" });
  }
};
app.get("/health", readiness);
app.get("/health/ready", readiness);

app.use("/api/catasto", catastoRoutes);
app.use("/api/filters", filterRoutes);
app.use("/api/mappa", mappaRoutes);
app.use("/api/parenti", parentiRoutes);
app.use("/api/mestieri", mestieriRoutes);
app.use("/api/segnalazioni", segnalazioneRoutes);
app.use("/api/visite", visiteRoutes);
app.use("/api/admin", adminRoutes);

if (staticDir) serveFrontend(app, staticDir);

// Error Handling: 404 in JSON anche per le rotte inesistenti, non la pagina
// HTML di default di Express.
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
