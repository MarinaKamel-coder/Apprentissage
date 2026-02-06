import { Router } from "express";
import {
  createCours,
  getCoursById,
  getAllCours,
  updateCours,
  deleteCours,
} from "../controllers/cours.controller.js";
import { requireRole } from "../middlewares/roles.middleware.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { Role } from "../generated/prisma/client.js";

const router = Router();

// Routes de lecture (auth global via app.use dans app.ts)
router.get("/", getAllCours);
router.get("/:id", getCoursById);

// Protégé → enseignant ou admin (authMiddleware sera exécuté avant)
router.post(
  "/",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  createCours
);

router.put(
  "/:id",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  updateCours
);

router.delete(
  "/:id",
  authMiddleware,
  requireRole(Role.enseignant, Role.admin),
  deleteCours
);

export default router;
