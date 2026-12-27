import { Router } from "express";
import { AdminController } from "../controllers/admin.controller.js";
import { adminLimiter, requireAdmin, requireRedattore } from "../middlewares/redattore.middleware.js";
import { asyncHandler } from "../middlewares/async-handler.js";

/**
 * API del pannello /admin. Limite, divieto di cache e autenticazione sono
 * montati una volta sola: una rotta nuova va aggiunta sotto
 * requireRedattore, o sotto requireAdmin se non è per tutti i redattori.
 */
const router = Router();

router.use(adminLimiter);
router.use((_req, res, next) => {
  res.set("Cache-Control", "no-store");
  next();
});

router.post("/sessione", asyncHandler(AdminController.accedi));
// Uscire deve riuscire anche con un token già revocato.
router.delete("/sessione", AdminController.esci);

router.use(requireRedattore);

router.get("/sessione", AdminController.sessione);
router.get("/segnalazioni", asyncHandler(AdminController.elencoSegnalazioni));
router.get("/segnalazioni/:id", asyncHandler(AdminController.dettaglioSegnalazione));
router.get("/segnalazioni/:id/immagine", asyncHandler(AdminController.immagineSegnalazione));
router.patch("/segnalazioni/:id", asyncHandler(AdminController.decidiSegnalazione));
router.get("/fuochi/:id", asyncHandler(AdminController.fuocoCorreggibile));
router.patch("/fuochi/:id", asyncHandler(AdminController.correggiFuoco));
router.get("/modifiche", asyncHandler(AdminController.elencoModifiche));
router.get("/statistiche", asyncHandler(AdminController.statistiche));
router.get("/qualita", asyncHandler(AdminController.qualitaDati));

router.use(requireAdmin);

router.get("/redattori", asyncHandler(AdminController.elencoRedattori));
router.post("/redattori", asyncHandler(AdminController.creaRedattore));
router.patch("/redattori/:id", asyncHandler(AdminController.aggiornaRedattore));
router.delete("/redattori/:id", asyncHandler(AdminController.eliminaRedattore));
router.post("/redattori/:id/token", asyncHandler(AdminController.nuovoToken));
router.get("/sistema", asyncHandler(AdminController.sistema));
router.post("/cache", asyncHandler(AdminController.svuotaCache));

export default router;
