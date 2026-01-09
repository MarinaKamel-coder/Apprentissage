import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/roles.middleware.js";
import { Role } from "../generated/prisma/client.js";

import {
  getQuestionById,
  getAllQuestions,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getQuestionsByQuiz
} from "../controllers/question.controller.js";

const router = Router();

// Routes publiques
router.get("/", getAllQuestions);       // Lire toutes les questions
router.get("/:id", getQuestionById);    // Lire une question spécifique
router.get("/quiz/:quizId", getQuestionsByQuiz);

// Routes protégées → enseignants ou admin seulement
router.post(
  "/",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  createQuestion
);

router.put(
  "/:id",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  updateQuestion
);

router.delete(
  "/:id",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  deleteQuestion
);

export default router;
