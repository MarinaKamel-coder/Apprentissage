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

// Catalogue public: accessible sans authentification (page d'accueil).
// Si un token valide est fourni, les cours/formations déjà suivis sont exclus.
router.get("/catalogue", getCatalogue);

// Le reste nécessite une authentification
router.use(authMiddleware);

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
