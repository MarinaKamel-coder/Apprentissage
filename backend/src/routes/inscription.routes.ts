import { Router } from "express";
import {
  inscrireCours,
  inscrireFormation,
  getMesInscriptions,
  getCatalogue,
  desinscrireCours,
  desinscrireFormation,
} from "../controllers/inscription.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authMiddleware);

// Récupérer le catalogue (cours/formations non inscrits)
router.get("/catalogue", getCatalogue);

// Récupérer mes inscriptions
router.get("/", getMesInscriptions);

// S'inscrire à un cours
router.post("/cours", inscrireCours);

// S'inscrire à une formation
router.post("/formation", inscrireFormation);

// Se désinscrire d'un cours
router.delete("/cours/:coursId", desinscrireCours);

// Se désinscrire d'une formation
router.delete("/formation/:formationId", desinscrireFormation);

export default router;
