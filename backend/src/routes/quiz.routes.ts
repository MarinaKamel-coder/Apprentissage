import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/roles.middleware.js";
import { Role } from "../generated/prisma/client.js";

import {
  getQuizById,
  getAllQuizzes,
  createQuiz,
  updateQuiz,
  deleteQuiz,
} from "../controllers/quiz.controller.js";

const router = Router();

// Routes publiques
router.get("/", getAllQuizzes);       // Lire tous les quiz
router.get("/:id", getQuizById);      // Lire un quiz spécifique

// Routes protégées → enseignants ou admin seulement
router.post(
  "/",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  createQuiz
);

router.put(
  "/:id",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  updateQuiz
);

router.delete(
  "/:id",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  deleteQuiz
);

export default router;
